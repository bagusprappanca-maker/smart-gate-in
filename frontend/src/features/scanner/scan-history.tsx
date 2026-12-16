import { History } from "lucide-react";

import type {
  ScanResult,
  ScanOutcome,
} from "@/types/scanner";

const statusStyles: Record<ScanOutcome, string> = {
  ACCEPTED: "bg-emerald-50 text-emerald-700",
  ALREADY_SCANNED: "bg-amber-50 text-amber-700",
  REJECTED: "bg-red-50 text-red-700",
  ERROR: "bg-slate-100 text-slate-700",
};

export function ScanHistory({
  items,
}: {
  items: ScanResult[];
}) {
  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">

      <div className="flex items-center gap-3 border-b border-slate-200 p-5">

        <History
          size={20}
          className="text-slate-500"
        />

        <div>
          <h2 className="font-semibold text-slate-900">
            Recent Scans
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Scan activity during this page session.
          </p>
        </div>

      </div>

      {items.length === 0 ? (
        <div className="p-10 text-center text-sm text-slate-500">
          No scan activity yet.
        </div>
      ) : (
        <div className="overflow-x-auto">

          <table className="w-full text-left text-sm">

            <thead className="bg-slate-50 text-xs text-slate-500">
              <tr>
                <th className="px-5 py-3">Time</th>
                <th className="px-5 py-3">Ticket Code</th>
                <th className="px-5 py-3">Container</th>
                <th className="px-5 py-3">Result</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">

              {items.map((item) => (
                <tr key={item.id}>

                  <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                    {new Date(item.timestamp).toLocaleTimeString()}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 font-mono text-xs">
                    {item.ticketCode}
                  </td>

                  <td className="px-5 py-4">
                    {item.ticket?.container_number ?? "-"}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${statusStyles[item.outcome]}`}
                    >
                      {item.outcome.replaceAll("_", " ")}
                    </span>
                  </td>

                </tr>
              ))}

            </tbody>

          </table>

        </div>
      )}

    </section>
  );
}