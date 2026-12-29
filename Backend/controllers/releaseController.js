const crypto = require("crypto");
const versionService = require("../services/VersionService");
const ReleaseNote = require("../models/ReleaseNote");
const DeviceToken = require("../models/DeviceToken");
const { sendBroadcastPush } = require("../utils/fcmService");

const hashToken = (token) =>
  crypto.createHash("sha256").update(String(token).trim()).digest("hex");

const dispatchReleasePush = async (release, { customTitle, customMessage } = {}) => {
  // Atomic lock prevents concurrent or duplicate pushes for the same release
  const locked = await ReleaseNote.findOneAndUpdate(
    {
      _id: release._id,
      pushNotificationSent: { $ne: true },
      pushStatus: { $ne: "sending" },
    },
    { $set: { pushStatus: "sending" } },
    { returnDocument: "after" }
  );

  if (!locked) {
    return {
      success: false,
      duplicate: true,
      message: "Push notification was already sent or is currently being dispatched for this release.",
    };
  }

  const pushTitle = (
    customTitle ||
    locked.pushTitle ||
    `HostelMate ${locked.version} Released!`
  ).trim();

  const pushMessage = (
    customMessage ||
    locked.pushMessage ||
    locked.description ||
    "A new HostelMate update is available! Open the application to experience the latest improvements."
  ).trim();

  try {
    const activeDevices = await DeviceToken.find({ isActive: true })
      .select("token userId")
      .lean();

    const uniqueUserIds = new Set(
      activeDevices.map((d) => String(d.userId)).filter(Boolean)
    );
    const alreadyDelivered = new Set(
      Array.isArray(locked.deliveredTokenHashes) ? locked.deliveredTokenHashes : []
    );

    const pendingTokens = Array.from(
      new Set(
        activeDevices
          .map((d) => (typeof d.token === "string" ? d.token.trim() : ""))
          .filter((t) => t && !alreadyDelivered.has(hashToken(t)))
      )
    );

    if (!pendingTokens.length) {
      const hadPriorDeliveries = alreadyDelivered.size > 0;
      locked.pushTitle = pushTitle;
      locked.pushMessage = pushMessage;
      locked.pushStatus = hadPriorDeliveries ? "sent" : "skipped";
      locked.pushNotificationSent = true;
      locked.pushSentAt = locked.pushSentAt || new Date();
      locked.pushStats = {
        targetDevices: locked.pushStats?.targetDevices || alreadyDelivered.size,
        targetUsers: uniqueUserIds.size,
        successCount: locked.pushStats?.successCount || alreadyDelivered.size,
        failureCount: 0,
        invalidTokensRemoved: locked.pushStats?.invalidTokensRemoved || 0,
        error: hadPriorDeliveries ? null : "no_registered_devices",
      };
      await locked.save();
      return {
        success: true,
        skipped: !hadPriorDeliveries,
        stats: locked.pushStats,
        release: locked,
      };
    }

    const result = await sendBroadcastPush({
      tokens: pendingTokens,
      title: pushTitle,
      body: pushMessage,
      tag: `hostelmate-release-${locked.version}`,
      route: "/release-notes",
      data: {
        type: "app_release",
        version: locked.version,
        releaseId: String(locked._id),
        title: pushTitle,
        body: pushMessage,
        route: "/release-notes",
        tag: `hostelmate-release-${locked.version}`,
      },
    });

    const isFirebaseMissing = result.reason === "firebase_not_initialized";
    const newlyDeliveredHashes = (result.succeededTokens || []).map(hashToken);
    const mergedDeliveredHashes = Array.from(
      new Set([...alreadyDelivered, ...newlyDeliveredHashes])
    );
    const failureCount = result.failureCount || 0;
    const totalSuccess = mergedDeliveredHashes.length;
    const allDelivered = !isFirebaseMissing && failureCount === 0 && totalSuccess > 0;

    locked.pushTitle = pushTitle;
    locked.pushMessage = pushMessage;
    locked.deliveredTokenHashes = mergedDeliveredHashes;
    locked.pushStatus = isFirebaseMissing
      ? "failed"
      : allDelivered
        ? "sent"
        : totalSuccess > 0
          ? "partial"
          : "failed";
    locked.pushNotificationSent = allDelivered;
    locked.pushSentAt = allDelivered ? new Date() : locked.pushSentAt || null;
    locked.pushStats = {
      targetDevices: alreadyDelivered.size + pendingTokens.length,
      targetUsers: uniqueUserIds.size,
      successCount: totalSuccess,
      failureCount,
      invalidTokensRemoved:
        (locked.pushStats?.invalidTokensRemoved || 0) +
        (result.invalidTokensRemoved || 0),
      error: isFirebaseMissing
        ? "firebase_not_initialized"
        : failureCount > 0
          ? `${failureCount} device(s) failed delivery; retry will target only undelivered devices.`
          : null,
    };
    await locked.save();

    return {
      success: allDelivered,
      partial: locked.pushStatus === "partial",
      stats: locked.pushStats,
      release: locked,
      reason: isFirebaseMissing ? "firebase_not_initialized" : undefined,
    };
  } catch (error) {
    console.error("dispatchReleasePush error:", error);
    await ReleaseNote.findByIdAndUpdate(locked._id, {
      $set: {
        pushStatus: "failed",
        "pushStats.error": error?.message || "push_dispatch_error",
      },
    });
    return {
      success: false,
      message: error?.message || "Failed to dispatch release notification",
    };
  }
};

const getLatestRelease = async (req, res) => {
  try {
    const release = await versionService.getLatestRelease();
    res.status(200).json({ success: true, release });
  } catch (error) {
    console.error("getLatestRelease error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

const getAllReleases = async (req, res) => {
  try {
    const releases = await versionService.getAllReleases();
    res.status(200).json({ success: true, releases });
  } catch (error) {
    console.error("getAllReleases error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

const getReleaseByVersion = async (req, res) => {
  try {
    const { version } = req.params;
    const release = await ReleaseNote.findOne({ version });
    if (!release) {
      return res.status(404).json({ success: false, message: "Release note not found" });
    }
    res.status(200).json({ success: true, release });
  } catch (error) {
    console.error("getReleaseByVersion error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

const createRelease = async (req, res) => {
  try {
    const { sendPush = false, pushTitle, pushMessage, ...releaseData } = req.body || {};
    if (pushTitle) releaseData.pushTitle = String(pushTitle).trim();
    if (pushMessage) releaseData.pushMessage = String(pushMessage).trim();

    const release = await ReleaseNote.create({
      ...releaseData,
      createdBy: req.user?.id || req.user?._id || req.admin?._id || undefined,
    });

    let pushResult = null;
    if (release.published && sendPush === true) {
      pushResult = await dispatchReleasePush(release, {
        customTitle: pushTitle,
        customMessage: pushMessage,
      });
    }

    res.status(201).json({
      success: true,
      release: pushResult?.release || release,
      pushResult,
    });
  } catch (error) {
    console.error("createRelease error:", error);
    res.status(400).json({ success: false, message: error.message });
  }
};

const notifyRelease = async (req, res) => {
  try {
    const release = await ReleaseNote.findById(req.params.id);
    if (!release) {
      return res.status(404).json({ success: false, message: "Release note not found" });
    }
    if (!release.published) {
      return res.status(400).json({
        success: false,
        message: "Only published releases can send push notifications.",
      });
    }

    const { pushTitle, pushMessage } = req.body || {};
    const result = await dispatchReleasePush(release, {
      customTitle: pushTitle,
      customMessage: pushMessage,
    });

    if (result.duplicate) {
      return res.status(409).json({ success: false, message: result.message });
    }

    return res.status(result.success || result.skipped ? 200 : 503).json({
      success: Boolean(result.success || result.skipped),
      ...result,
    });
  } catch (error) {
    console.error("notifyRelease error:", error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

const updateRelease = async (req, res) => {
  try {
    const release = await ReleaseNote.findByIdAndUpdate(req.params.id, req.body, { returnDocument: "after" });
    res.status(200).json({ success: true, release });
  } catch (error) {
    console.error("updateRelease error:", error);
    res.status(400).json({ success: false, message: error.message });
  }
};

const deleteRelease = async (req, res) => {
  try {
    await ReleaseNote.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: "Release deleted" });
  } catch (error) {
    console.error("deleteRelease error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

const markReleaseAsRead = async (req, res) => {
  try {
    const userId = req.user?.id || req.user?._id;
    const workspaceId = req.context?.workspaceId;
    const { version } = req.body;
    const result = await versionService.markAsRead(userId, workspaceId, version);
    res.status(200).json(result);
  } catch (error) {
    console.error("markReleaseAsRead error:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

module.exports = {
  getLatestRelease,
  getAllReleases,
  getReleaseByVersion,
  createRelease,
  updateRelease,
  deleteRelease,
  markReleaseAsRead,
  notifyRelease,
};
