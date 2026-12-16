"use client";

import { useSyncExternalStore } from "react";

import { WifiOff } from "lucide-react";

function subscribe(callback: () => void) {
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);

  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
}

function getSnapshot() {
  return navigator.onLine;
}

function getServerSnapshot() {
  return true;
}

export function ConnectionStatus() {
  const isOnline = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  if (isOnline) {
    return null;
  }

  return (
    <div
      role="alert"
      className="fixed bottom-4 left-4 right-4 z-[100] mx-auto flex max-w-xl items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-amber-900 shadow-lg"
    >
      <WifiOff className="h-5 w-5 shrink-0" />

      <div>
        <p className="text-sm font-semibold">
          You are offline
        </p>

        <p className="mt-1 text-xs text-amber-700">
          Reconnect to continue gate operations.
        </p>
      </div>
    </div>
  );
}