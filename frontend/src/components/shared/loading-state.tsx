import { LoaderCircle } from "lucide-react";

export function LoadingState({
  message = "Loading data...",
}: {
  message?: string;
}) {
  return (
    <div className="flex min-h-48 flex-col items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white">

      <LoaderCircle
        size={28}
        className="animate-spin text-blue-600"
      />

      <p className="text-sm text-slate-500">
        {message}
      </p>

    </div>
  );
}