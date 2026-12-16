"use client";

import { useEffect } from "react";

export function PwaRegister() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) {
      return;
    }

    if (!window.isSecureContext) {
      return;
    }

    const mode =
      process.env.NODE_ENV === "production"
        ? "production"
        : "development";

    navigator.serviceWorker
      .register(`/sw.js?mode=${mode}`, {
        scope: "/",
        updateViaCache: "none",
      })
      .then((registration) => {
        console.info(
          "[PWA] Service worker registered:",
          registration.scope,
        );
      })
      .catch((error) => {
        console.error(
          "[PWA] Registration failed:",
          error,
        );
      });
  }, []);

  return null;
}