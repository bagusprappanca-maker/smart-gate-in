import { cn } from "@/lib/utils";

const statusStyles: Record<string, string> = {
  PENDING:
    "bg-amber-50 text-amber-700 ring-amber-200",

  SCANNED_IN:
    "bg-emerald-50 text-emerald-700 ring-emerald-200",

  SUCCESS:
    "bg-emerald-50 text-emerald-700 ring-emerald-200",

  FAILED:
    "bg-red-50 text-red-700 ring-red-200",

  PROCESSING:
    "bg-blue-50 text-blue-700 ring-blue-200",

  MOCK:
    "bg-slate-100 text-slate-600 ring-slate-200",

  WEBCAM:
    "bg-violet-50 text-violet-700 ring-violet-200",

  CCTV:
    "bg-blue-50 text-blue-700 ring-blue-200",
};

export function StatusBadge({
  status,
}: {
  status: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5",
        "whitespace-nowrap rounded-full px-2.5 py-1",
        "text-xs font-medium ring-1 ring-inset",
        statusStyles[status] ||
          "bg-slate-100 text-slate-600 ring-slate-200",
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />

      {status.replaceAll("_", " ")}
    </span>
  );
}