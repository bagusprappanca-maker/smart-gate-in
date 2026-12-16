import Link from "next/link";

import { Eye, Download } from "lucide-react";

import { StatusBadge } from "@/components/ui/status-badge";

import { ticketService } from "@/services/ticket.service";
import { formatDateTime } from "@/lib/utils";

import type { Ticket } from "@/types/ticket";

export function TicketTable({
  tickets,
}: {
  tickets: Ticket[];
}) {
  return (
    <div className="overflow-x-auto">

      <table className="w-full whitespace-nowrap text-left text-sm">

        <thead className="border-y border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">

          <tr>
            <th className="px-5 py-4">Ticket</th>
            <th className="px-5 py-4">Container</th>
            <th className="px-5 py-4">Truck Plate</th>
            <th className="px-5 py-4">Driver</th>
            <th className="px-5 py-4">Status</th>
            <th className="px-5 py-4">Created At</th>
            <th className="px-5 py-4">Actions</th>
          </tr>

        </thead>

        <tbody className="divide-y divide-slate-100">

          {tickets.map((ticket) => (
            <tr
              key={ticket.id}
              className="transition-colors hover:bg-slate-50"
            >

              <td className="px-5 py-4">

                <Link
                  href={`/tickets/${ticket.id}`}
                  className="block max-w-44 truncate font-semibold text-blue-600 hover:underline"
                  title={ticket.ticket_code}
                >
                  {ticket.ticket_code}
                </Link>

                <p className="mt-1 text-xs text-slate-400">
                  ID #{ticket.id}
                </p>

              </td>

              <td className="px-5 py-4 font-medium text-slate-900">
                {ticket.container_number}
              </td>

              <td className="px-5 py-4 text-slate-600">
                {ticket.truck_plate}
              </td>

              <td className="px-5 py-4 text-slate-600">
                {ticket.driver_name}
              </td>

              <td className="px-5 py-4">
                <StatusBadge status={ticket.status} />
              </td>

              <td className="px-5 py-4 text-xs text-slate-500">
                {formatDateTime(ticket.created_at)}
              </td>

              <td className="px-5 py-4">

                <div className="flex items-center gap-2">

                  <Link
                    href={`/tickets/${ticket.id}`}
                    title="View ticket"
                    aria-label="View ticket"
                    className="rounded-lg border border-slate-200 p-2 text-blue-600 hover:bg-blue-50"
                  >
                    <Eye size={17} />
                  </Link>

                  <a
                    href={ticketService.pdfUrl(ticket.id)}
                    title="Download Gate Pass"
                    aria-label="Download Gate Pass"
                    className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100"
                  >
                    <Download size={17} />
                  </a>

                </div>

              </td>

            </tr>
          ))}

        </tbody>

      </table>

    </div>
  );
}