import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ScanLine,
  Info,
} from "lucide-react";

import type { ScanResult } from "@/types/scanner";

const configurations = {
  ACCEPTED: {
    title: "Gate-In Accepted",
    icon: CheckCircle2,
    color: "text-emerald-700",
    background: "bg-emerald-50",
    border: "border-emerald-200",
  },

  ALREADY_SCANNED: {
    title: "Already Scanned",
    icon: AlertTriangle,
    color: "text-amber-700",
    background: "bg-amber-50",
    border: "border-amber-200",
  },

  REJECTED: {
    title: "Gate-In Rejected",
    icon: XCircle,
    color: "text-red-700",
    background: "bg-red-50",
    border: "border-red-200",
  },

  ERROR: {
    title: "Scan Could Not Be Confirmed",
    icon: AlertTriangle,
    color: "text-red-700",
    background: "bg-red-50",
    border: "border-red-200",
  },
};

export function ScanResultCard({
  result,
}: {
  result: ScanResult | null;
}) {
  if (!result) {
    return (
      <div className="flex min-h-80 flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-8 text-center">

        <ScanLine
          size={48}
          className="mb-4 text-slate-300"
        />

        <h2 className="font-semibold text-slate-700">
          Waiting for scan
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          Scan a gate pass to display validation results.
        </p>

      </div>
    );
  }

  const config = configurations[result.outcome];
  const Icon = config.icon;
  const ticket = result.ticket;

  return (
    <section
      aria-live="polite"
      className="overflow-hidden rounded-xl border border-slate-200 bg-white"
    >
      <div
        className={`flex items-center gap-4 border-b p-6 ${config.background} ${config.border}`}
      >
        <Icon
          size={40}
          className={`shrink-0 ${config.color}`}
        />

        <div>
          <h2 className={`text-xl font-bold ${config.color}`}>
            {config.title}
          </h2>

          <p className="mt-1 text-sm text-slate-600">
            {result.message}
          </p>
        </div>
      </div>

      <div className="space-y-5 p-6">

        <div>
          <p className="text-xs text-slate-500">
            Ticket Code
          </p>

          <p className="mt-1 break-all font-mono text-sm font-semibold text-slate-900">
            {result.ticketCode}
          </p>
        </div>

        {ticket && (
          <div className="grid grid-cols-1 gap-5 border-t border-slate-100 pt-5 sm:grid-cols-2">

            <Detail
              label="Container Number"
              value={ticket.container_number}
            />

            <Detail
              label="Truck Plate"
              value={ticket.truck_plate}
            />

            <Detail
              label="Driver Name"
              value={ticket.driver_name}
            />

            <Detail
              label="Status"
              value={ticket.status}
            />

            <Detail
              label="Gate Entry Time"
              value={
                ticket.scanned_at
                  ? new Date(ticket.scanned_at).toLocaleString()
                  : "-"
              }
            />

          </div>
        )}

        {result.outcome === "ACCEPTED" && (
          <div className="flex items-start gap-3 rounded-lg bg-blue-50 p-4 text-sm text-blue-700">

            <Info size={18} className="shrink-0" />

            <p>
              Coarri, barrier gate, and CCTV jobs are
              processed asynchronously. Monitor their
              results in the operational modules.
            </p>

          </div>
        )}

        {result.outcome === "ERROR" && (
          <div className="rounded-lg bg-amber-50 p-4 text-sm text-amber-800">
            Check the ticket status before scanning again.
            The server may have processed the request.
          </div>
        )}

      </div>
    </section>
  );
}

function Detail({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div>
      <p className="text-xs text-slate-500">
        {label}
      </p>

      <p className="mt-1 text-sm font-semibold text-slate-900">
        {value}
      </p>
    </div>
  );
}