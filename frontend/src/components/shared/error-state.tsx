"use client";

import { AlertTriangle, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";

interface ErrorStateProps {
  message?: string;
  onRetry?: () => void;
}

export function ErrorState({
  message = "Unable to load data.",
  onRetry,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="flex min-h-48 flex-col items-center
      justify-center rounded-xl border border-red-200
      bg-white p-6 text-center"
    >
      <div className="mb-4 rounded-full bg-red-50 p-3">
        <AlertTriangle
          size={28}
          className="text-red-600"
        />
      </div>

      <h3 className="font-semibold text-slate-900">
        Something went wrong
      </h3>

      <p className="mt-2 max-w-md text-sm text-slate-500">
        {message}
      </p>

      {onRetry && (
        <Button
          variant="secondary"
          className="mt-4"
          onClick={onRetry}
        >
          <RefreshCw size={16} />
          Try again
        </Button>
      )}
    </div>
  );
}