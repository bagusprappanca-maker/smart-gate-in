import {
  CircleCheck,
  CircleX,
  Clock,
  LoaderCircle,
} from "lucide-react";

import type {
  IntegrationStatus,
} from "@/types/integration";

const statusConfig = {
  SUCCESS: {
    label: "Success",
    icon: CircleCheck,
    className: "bg-emerald-50 text-emerald-700",
  },
  FAILED: {
    label: "Failed",
    icon: CircleX,
    className: "bg-red-50 text-red-700",
  },
  PENDING: {
    label: "Pending",
    icon: Clock,
    className: "bg-amber-50 text-amber-700",
  },
  PROCESSING: {
    label: "Processing",
    icon: LoaderCircle,
    className: "bg-blue-50 text-blue-700",
  },
};

export function IntegrationStatusBadge({
  status,
}: {
  status: IntegrationStatus;
}) {
  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${config.className}`}
    >
      <Icon
        size={13}
        className={
          status === "PROCESSING" ? "animate-spin" : ""
        }
      />

      {config.label}
    </span>
  );
}