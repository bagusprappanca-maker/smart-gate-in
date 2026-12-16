import { Inbox } from "lucide-react";

export function EmptyState({
  title = "No data available",
  description = "There are no records to display.",
}: {
  title?: string;
  description?: string;
}) {
  return (
    <div className="flex min-h-48 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center">

      <div className="mb-3 rounded-full bg-slate-100 p-4">
        <Inbox
          size={28}
          className="text-slate-400"
        />
      </div>

      <h3 className="font-medium text-slate-900">
        {title}
      </h3>

      <p className="mt-1 text-sm text-slate-500">
        {description}
      </p>

    </div>
  );
}