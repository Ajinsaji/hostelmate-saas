/* eslint-disable no-undef */

// Firebase Cloud Messaging Service Worker for Android PWA & Web Push
importScripts("https://www.gstatic.com/firebasejs/12.13.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/12.13.0/firebase-messaging-compat.js");
importScripts("/firebase-config.js");

const firebaseConfig = (typeof self !== "undefined" && self.__FIREBASE_CONFIG__) || {};

const activeConfig = {
  apiKey: firebaseConfig.apiKey || "",
  authDomain: firebaseConfig.authDomain || "hostelmate-f0de8.firebaseapp.com",
  projectId: firebaseConfig.projectId || "hostelmate-f0de8",
  storageBucket: firebaseConfig.storageBucket || "hostelmate-f0de8.firebasestorage.app",
  messagingSenderId: firebaseConfig.messagingSenderId || "654995812093",
  appId: firebaseConfig.appId || "1:654995812093:web:5d2b7c4f4a3e2189",
};

try {
  if (!firebase.apps.length) {
    firebase.initializeApp(activeConfig);
  }
  const messaging = firebase.messaging();

  messaging.onBackgroundMessage((payload) => {
    const title =
      payload?.notification?.title ||
      payload?.data?.title ||
      "HostelMate";

    const body =
      payload?.notification?.body ||
      payload?.data?.body ||
      payload?.data?.message ||
      "New notification received.";

    const isRelease = payload?.data?.type === "app_release";
    const defaultRoute = isRelease ? "/release-notes" : "/notifications";

    const route =
      payload?.data?.route ||
      payload?.data?.deepLink ||
      payload?.fcmOptions?.link ||
      defaultRoute;

    const releaseTag = isRelease
      ? `hostelmate-release-${payload?.data?.version || "latest"}`
      : null;

    const options = {
      body,
      icon: payload?.notification?.icon || "/logo192.png",
      badge: "/logo192.png",
      image: payload?.notification?.image || undefined,
      tag:
        payload?.data?.tag ||
        releaseTag ||
        payload?.data?.notificationId ||
        payload?.data?.referenceId ||
        "hostelmate-alert",
      renotify: !isRelease,
      requireInteraction: true,
      silent: false,
      vibrate: [200, 100, 200],
      data: {
        route,
        type: payload?.data?.type || "general",
        version: payload?.data?.version || null,
        notificationId: payload?.data?.notificationId,
        referenceId: payload?.data?.referenceId,
        timestamp: Date.now(),
      },
      actions: [
        { action: "open_notification", title: isRelease ? "View Update" : "Open" },
        { action: "dismiss", title: "Dismiss" },
      ],
    };

    self.registration.showNotification(title, options);
  });
} catch (err) {
  // Silent fallback if firebase initialization fails in service worker environment
}

// Notification Click Deep-Link Handling
self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  if (event.action === "dismiss") {
    return;
  }

  const route = event.notification.data?.route || "/notifications";
  const targetUrl = route.startsWith("http") ? route : `${self.location.origin}${route.startsWith("/") ? "" : "/"}${route}`;

  event.waitUntil(
    clients.matchAll({
      type: "window",
      includeUncontrolled: true,
    })
    .then((clientList) => {
        for (const client of clientList) {
          if ("focus" in client) {
            client.focus();
            client.postMessage({
              type: "FCM_NAVIGATE",
              route,
            });
            return;
          }
        }

        if (clients.openWindow) {
          return clients.openWindow(targetUrl);
        }
      })
  );
});
