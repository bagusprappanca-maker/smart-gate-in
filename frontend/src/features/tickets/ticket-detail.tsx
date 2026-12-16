"use client";

import Link from "next/link";

import {
  ArrowLeft,
  Download,
  Ticket as TicketIcon,
  Container,
  Truck,
  UserRound,
  CalendarDays,
  Clock3,
  FileText,
  RefreshCw,
  Copy,
} from "lucide-react";

import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";

import { ticketService } from "@/services/ticket.service";

import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";

import {
  Card,
  CardHeader,
  CardContent,
} from "@/components/ui/card";

import { PageHeader } from "@/components/shared/page-header";
import { LoadingState } from "@/components/shared/loading-state";
import { ErrorState } from "@/components/shared/error-state";

import { formatDateTime } from "@/lib/utils";

export function TicketDetail({
  id,
}: {
  id: number;
}) {
  const ticketQuery = useQuery({
    queryKey: ["tickets", "detail", id],
    queryFn: () => ticketService.detail(id),
    refetchInterval: 15000,
  });

  const ticket = ticketQuery.data?.data;

  async function copyTicketCode() {
    if (!ticket) return;

    try {
      await navigator.clipboard.writeText(
        ticket.ticket_code,
      );

      toast.success("Ticket code copied.");
    } catch {
      toast.error("Unable to copy ticket code.");
    }
  }

  const details = ticket
    ? [
        {
          label: "Container Number",
          value: ticket.container_number,
          icon: Container,
        },
        {
          label: "Truck Plate",
          value: ticket.truck_plate,
          icon: Truck,
        },
        {
          label: "Driver Name",
          value: ticket.driver_name,
          icon: UserRound,
        },
        {
          label: "Created At",
          value: formatDateTime(ticket.created_at),
          icon: CalendarDays,
        },
        {
          label: "Gate-In Time",
          value: ticket.scanned_at
            ? formatDateTime(ticket.scanned_at)
            : "Not scanned yet",
          icon: Clock3,
        },
        {
          label: "Last Updated",
          value: formatDateTime(ticket.updated_at),
          icon: CalendarDays,
        },
      ]
    : [];

  return (
    <>

      <PageHeader
        title="Ticket Detail"
        description="View container entry and gate pass information."
        actions={
          <>
            <Link
              href="/tickets"
              className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-blue-600"
            >
              <ArrowLeft size={17} />
              Back to Tickets
            </Link>

            <Button
              variant="secondary"
              loading={ticketQuery.isFetching}
              onClick={() => ticketQuery.refetch()}
            >
              {!ticketQuery.isFetching && (
                <RefreshCw size={16} />
              )}
              Refresh
            </Button>
          </>
        }
      />

      {ticketQuery.isPending && (
        <LoadingState message="Loading ticket information..." />
      )}

      {ticketQuery.isError && (
        <ErrorState
          message={ticketQuery.error.message}
          onRetry={() => ticketQuery.refetch()}
        />
      )}

      {ticket && !ticketQuery.isError && (
        <div className="max-w-5xl space-y-6">

          <Card>

            <CardHeader className="border-b border-slate-200 pb-5">

              <div className="flex flex-wrap items-center justify-between gap-4">

                <div className="flex min-w-0 items-center gap-4">

                  <div className="shrink-0 rounded-xl bg-blue-50 p-3 text-blue-600">
                    <TicketIcon size={28} />
                  </div>

                  <div className="min-w-0">

                    <p className="text-xs text-slate-500">
                      Ticket Code
                    </p>

                    <div className="mt-1 flex items-center gap-2">

                      <h2 className="break-all text-lg font-bold text-slate-900">
                        {ticket.ticket_code}
                      </h2>

                      <button
                        type="button"
                        onClick={copyTicketCode}
                        title="Copy ticket code"
                        aria-label="Copy ticket code"
                        className="shrink-0 rounded-md p-2 text-slate-500 hover:bg-slate-100"
                      >
                        <Copy size={16} />
                      </button>

                    </div>

                  </div>

                </div>

                <StatusBadge status={ticket.status} />

              </div>

            </CardHeader>

            <CardContent>

              <div className="grid gap-6 md:grid-cols-2">

                {details.map((detail) => {
                  const Icon = detail.icon;

                  return (
                    <div
                      key={detail.label}
                      className="flex items-start gap-3 rounded-lg bg-slate-50 p-4"
                    >

                      <Icon
                        size={20}
                        className="mt-1 shrink-0 text-slate-500"
                      />

                      <div className="min-w-0">

                        <p className="text-xs text-slate-500">
                          {detail.label}
                        </p>

                        <p className="mt-1 break-words font-semibold text-slate-900">
                          {detail.value}
                        </p>

                      </div>

                    </div>
                  );
                })}

              </div>

            </CardContent>

          </Card>

          <Card>

            <CardHeader>
              <h3 className="font-semibold text-slate-900">
                Gate Pass Document
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Download the official entry permit with QR Code.
              </p>
            </CardHeader>

            <CardContent>

              <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 p-5">

                <div className="flex items-center gap-4">

                  <div className="rounded-lg bg-red-50 p-3 text-red-600">
                    <FileText size={30} />
                  </div>

                  <div>

                    <p className="font-medium text-slate-900">
                      PDF Gate Pass
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      A5 printable document with QR Code
                    </p>

                  </div>

                </div>

                <a
                  href={ticketService.pdfUrl(ticket.id)}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-medium text-white hover:bg-blue-700"
                >
                  <Download size={18} />
                  Download PDF
                </a>

              </div>

            </CardContent>

          </Card>

        </div>
      )}

    </>
  );
}