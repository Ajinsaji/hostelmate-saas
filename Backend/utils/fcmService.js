const { logger } = require("./logger");
const { getMessaging } = require("./firebaseAdmin");
const DeviceToken = require("../models/DeviceToken");
const { createPerformanceTimer } = require("./performanceTiming");

async function sendPushToUserDevices({
  userId,
  hostelId,
  title,
  body,
  data = {},
}) {
  const timer = createPerformanceTimer("sendPushToUserDevices", logger);
  const messaging = getMessaging();

  if (!messaging) {
    console.warn("[fcmService] Firebase Admin SDK not initialized.");
    timer.finish("FCM performance");
    return {
      success: false,
      reason: "firebase_not_initialized",
    };
  }

  const tokens = Array.isArray(data.tokens) ? data.tokens : [];

  if (!tokens.length) {
    logger.info(
      `[fcmService] No registered device tokens found for user ${userId}`
    );
    timer.finish("FCM performance");
    return {
      success: true,
      sent: 0,
    };
  }

  logger.info(
    `[fcmService] Sending FCM to ${tokens.length} device(s) for user ${userId}`
  );

  const payloadData = {};

  Object.entries(data.payload || {}).forEach(([key, value]) => {
    payloadData[key] =
      typeof value === "string" ? value : JSON.stringify(value);
  });

  const message = {
    tokens,

    notification: {
      title: title || "HostelMate",
      body: body || "New notification",
    },

    data: payloadData,

    android: {
      priority: "high",
      notification: {
        channelId: "hostelmate_v2",
        sound: "default",
        defaultSound: true,
        defaultVibrateTimings: true,
        defaultLightSettings: true,
        visibility: "public",
        notificationPriority: "PRIORITY_HIGH",
        clickAction: "OPEN_ACTIVITY_1",
      },
    },

    webpush: {
      headers: {
        Urgency: "high",
      },
      notification: {
        title: title || "HostelMate",
        body: body || "New notification",
        icon: "/logo192.png",
        badge: "/logo192.png",
        requireInteraction: true,
      },
      fcmOptions: {
        link: payloadData.route
          ? (payloadData.route.startsWith("http") ? payloadData.route : `https://hostelmate-saas.vercel.app${payloadData.route.startsWith("/") ? "" : "/"}${payloadData.route}`)
          : "https://hostelmate-saas.vercel.app/",
      },
    },
  };

  try {
    const response = await messaging.sendEachForMulticast(message);

    logger.info("[fcmService] FCM send result:", {
      successCount: response.successCount,
      failureCount: response.failureCount,
      total: tokens.length,
    });

    if (response.failureCount > 0) {
      console.warn(
        `[fcmService] ${response.failureCount} message(s) failed`
      );
    }

    const invalidTokens = [];

    response.responses.forEach((res, index) => {
      const safeFingerprint = tokens[index] ? `${tokens[index].slice(0, 8)}...` : "unknown";
      if (!res.success) {
        logger.error(
          `[fcmService] Token failed (${safeFingerprint}):`,
          res.error?.code,
          res.error?.message
        );

        const code = res.error?.code || "";

        if (
          code === "messaging/registration-token-not-registered" ||
          code === "registration-token-not-registered" ||
          code.endsWith("/registration-token-not-registered")
        ) {
          invalidTokens.push(tokens[index]);
        }
      } else {
        logger.info(
          `[fcmService] Message sent successfully: ${res.messageId}`
        );
      }
    });

    if (invalidTokens.length) {
      logger.info(
        `[fcmService] Removing ${invalidTokens.length} invalid token(s)`
      );

      await timer.measure("invalidTokenCleanupMs", () => DeviceToken.deleteMany({
        token: { $in: invalidTokens },
      }));
    }

    timer.finish("FCM performance");
    return {
      success: response.successCount > 0,
      successCount: response.successCount,
      failureCount: response.failureCount,
      total: tokens.length,
      invalidTokensCount: invalidTokens.length,
      responses: response.responses.map((r) => ({
        success: r.success,
        messageId: r.messageId || null,
        errorCode: r.error?.code || null,
      })),
    };
  } catch (error) {
    logger.error(
      "[fcmService] Fatal FCM error:",
      error?.message || error
    );

    timer.finish("FCM performance");
    return {
      success: false,
      error: error?.message || String(error),
    };
  }
}

/**
 * Sends a broadcast push notification (e.g. new HostelMate release announcement)
 * to a deduplicated list of device tokens in safe FCM multicast batches (<= 500 per batch).
 * Never includes tenant-private data. Automatically removes unregistered/invalid tokens.
 */
async function sendBroadcastPush({
  tokens = [],
  title,
  body,
  data = {},
  tag = "hostelmate-release",
  route = "/release-notes",
}) {
  const messaging = getMessaging();

  if (!messaging) {
    console.warn("[fcmService] Firebase Admin SDK not initialized.");
    return {
      success: false,
      reason: "firebase_not_initialized",
      successCount: 0,
      failureCount: 0,
      total: 0,
      invalidTokensRemoved: 0,
    };
  }

  const uniqueTokens = Array.from(
    new Set(
      (Array.isArray(tokens) ? tokens : [])
        .map((t) => (typeof t === "string" ? t.trim() : ""))
        .filter(Boolean)
    )
  );

  if (!uniqueTokens.length) {
    return {
      success: true,
      successCount: 0,
      failureCount: 0,
      total: 0,
      invalidTokensRemoved: 0,
    };
  }

  const payloadData = {};
  Object.entries(data || {}).forEach(([key, value]) => {
    payloadData[key] =
      typeof value === "string" ? value : JSON.stringify(value);
  });
  if (!payloadData.route) payloadData.route = route;
  if (!payloadData.tag) payloadData.tag = tag;

  const linkUrl = payloadData.route.startsWith("http")
    ? payloadData.route
    : `https://hostelmate-saas.vercel.app${payloadData.route.startsWith("/") ? "" : "/"}${payloadData.route}`;

  const BATCH_SIZE = 500;
  let successCount = 0;
  let failureCount = 0;
  const succeededTokens = [];
  const invalidTokens = [];

  for (let i = 0; i < uniqueTokens.length; i += BATCH_SIZE) {
    const batch = uniqueTokens.slice(i, i + BATCH_SIZE);
    const message = {
      tokens: batch,
      notification: {
        title: title || "HostelMate – New Update Available",
        body:
          body ||
          "A new HostelMate update is available! Open the application to experience the latest improvements.",
      },
      data: payloadData,
      android: {
        priority: "high",
        notification: {
          channelId: "hostelmate_releases",
          sound: "default",
          defaultSound: true,
          defaultVibrateTimings: true,
          defaultLightSettings: true,
          visibility: "public",
          notificationPriority: "PRIORITY_HIGH",
          tag,
        },
      },
      webpush: {
        headers: {
          Urgency: "high",
        },
        notification: {
          title: title || "HostelMate – New Update Available",
          body:
            body ||
            "A new HostelMate update is available! Open the application to experience the latest improvements.",
          icon: "/logo192.png",
          badge: "/logo192.png",
          tag,
          renotify: false,
          requireInteraction: true,
        },
        fcmOptions: {
          link: linkUrl,
        },
      },
    };

    try {
      const response = await messaging.sendEachForMulticast(message);
      successCount += response.successCount || 0;
      failureCount += response.failureCount || 0;

      response.responses.forEach((res, idx) => {
        if (res.success) {
          succeededTokens.push(batch[idx]);
        } else {
          const code = res.error?.code || "";
          if (
            code === "messaging/registration-token-not-registered" ||
            code === "registration-token-not-registered" ||
            code.endsWith("/registration-token-not-registered") ||
            code === "messaging/invalid-registration-token" ||
            code.endsWith("/invalid-registration-token")
          ) {
            invalidTokens.push(batch[idx]);
          }
        }
      });
    } catch (err) {
      logger.error("[fcmService] Broadcast batch error:", err?.message || err);
      failureCount += batch.length;
    }
  }

  let invalidTokensRemoved = 0;
  if (invalidTokens.length) {
    try {
      const result = await DeviceToken.deleteMany({
        token: { $in: invalidTokens },
      });
      invalidTokensRemoved = result.deletedCount || invalidTokens.length;
    } catch (err) {
      logger.warn("[fcmService] Invalid token cleanup warning:", err?.message || err);
    }
  }

  return {
    success: successCount > 0 || failureCount === 0,
    successCount,
    failureCount,
    total: uniqueTokens.length,
    succeededTokens,
    invalidTokensRemoved,
  };
}

module.exports = {
  sendPushToUserDevices,
  sendBroadcastPush,
};
