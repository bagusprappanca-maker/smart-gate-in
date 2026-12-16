"use client";

import Link from "next/link";

import {
  Ticket,
  CircleCheck,
  Clock3,
  ScanLine,
  Plus,
  RefreshCw,
  ArrowRight,
  AlertTriangle,
  Camera,
  Webhook,
} from "lucide-react";

import { useQuery } from "@tanstack/react-query";

import { ticketService } from "@/services/ticket.service";

import { PageHeader } from "@/components/shared/page-header";
import { LoadingState } from "@/components/shared/loading-state";
import { EmptyState } from "@/components/shared/empty-state";

import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";

import {
  Card,
  CardHeader,
  CardContent,
} from "@/components/ui/card";

import { formatDateTime } from "@/lib/utils";

import { StatCard } from "./stat-card";
import { GateStatusChart } from "./gate-status-chart";

const quickActions = [
  {
    title: "Create Ticket",
    description: "Register a container and vehicle",
    href: "/tickets/create",
    icon: Plus,
  },
  {
    title: "Gate Scanner",
    description: "Validate incoming gate passes",
    href: "/scanner",
    icon: ScanLine,
  },
  {
    title: "Integration Logs",
    description: "Monitor asynchronous integrations",
    href: "/integrations",
    icon: Webhook,
  },
  {
    title: "CCTV Monitoring",
    description: "View vehicle capture records",
    href: "/captures",
    icon: Camera,
  },
];

export function DashboardContent() {
  const statsQuery = useQuery({
    queryKey: ["tickets", "statistics"],
    queryFn: () => ticketService.statistics(),
    refetchInterval: 15000,
  });

  const recentQuery = useQuery({
    queryKey: ["tickets", "recent"],
    queryFn: () =>
      ticketService.list({
        per_page: 5,
        sort: "created_at",
        direction: "desc",
      }),
    refetchInterval: 15000,
  });

  async function refresh() {
    await Promise.all([
      statsQuery.refetch(),
      recentQuery.refetch(),
    ]);
  }

  const refreshing =
    statsQuery.isFetching ||
    recentQuery.isFetching;

  return (
    <>

      <PageHeader
        title="Gate Overview"
        description="Monitor container entry and gate operations."
        actions={
          <Button
            variant="secondary"
            onClick={refresh}
            loading={refreshing}
          >
            {!refreshing && <RefreshCw size={16} />}
            Refresh
          </Button>
        }
      />

      {statsQuery.isPending && (
        <LoadingState message="Loading gate statistics..." />
      )}

      {statsQuery.isError && (
        <Card className="p-5">

          <div className="flex items-center gap-3 text-red-600">
            <AlertTriangle size={22} />

            <p className="text-sm">
              {statsQuery.error.message}
            </p>
          </div>

          <Button
            variant="secondary"
            className="mt-4"
            onClick={() => statsQuery.refetch()}
          >
            Try again
          </Button>

        </Card>
      )}

      {statsQuery.data && (
        <>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">

            <StatCard
              title="Total Tickets"
              value={statsQuery.data.total}
              description="All registered gate passes"
              icon={Ticket}
              color="blue"
            />

            <StatCard
              title="Scanned In"
              value={statsQuery.data.scanned}
              description="Successfully validated tickets"
              icon={CircleCheck}
              color="green"
            />

            <StatCard
              title="Pending"
              value={statsQuery.data.pending}
              description="Waiting for gate entry"
              icon={Clock3}
              color="amber"
            />

          </div>

          <div className="mt-6 grid gap-6 xl:grid-cols-2">

            <GateStatusChart
              pending={statsQuery.data.pending}
              scanned={statsQuery.data.scanned}
            />

            <Card>

              <CardHeader>
                <h3 className="font-semibold text-slate-900">
                  Quick Actions
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Access operational modules
                </p>
              </CardHeader>

              <CardContent className="space-y-3">

                {quickActions.map((action) => {
                  const Icon = action.icon;

                  return (
                    <Link
                      key={action.href}
                      href={action.href}
                      className="flex items-center gap-3 rounded-lg border border-slate-200 p-3 transition hover:border-blue-300 hover:bg-blue-50"
                    >

                      <div className="rounded-lg bg-blue-50 p-2.5 text-blue-600">
                        <Icon size={20} />
                      </div>

                      <div className="min-w-0 flex-1">

                        <p className="text-sm font-semibold text-slate-900">
                          {action.title}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          {action.description}
                        </p>

                      </div>

                      <ArrowRight
                        size={17}
                        className="shrink-0 text-slate-400"
                      />

                    </Link>
                  );
                })}

              </CardContent>

            </Card>

          </div>

        </>
      )}

      <Card className="mt-6">

        <CardHeader className="flex flex-row items-center justify-between gap-4">

          <div>
            <h3 className="font-semibold text-slate-900">
              Recent Tickets
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Latest registered gate passes
            </p>
          </div>

          <Link
            href="/tickets"
            className="whitespace-nowrap text-sm font-medium text-blue-600 hover:underline"
          >
            View all
          </Link>

        </CardHeader>

        <CardContent>

          {recentQuery.isPending && (
            <LoadingState />
          )}

          {recentQuery.isError && (
            <p role="alert" className="text-sm text-red-600">
              {recentQuery.error.message}
            </p>
          )}

          {recentQuery.data?.data.length === 0 && (
            <EmptyState
              title="No tickets yet"
              description="Create a gate pass to get started."
            />
          )}

          {recentQuery.data &&
            recentQuery.data.data.length > 0 && (
              <div className="overflow-x-auto">

                <table className="w-full whitespace-nowrap text-left text-sm">

                  <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">

                    <tr>
                      <th className="px-4 py-3">
                        Container
                      </th>

                      <th className="px-4 py-3">
                        Truck Plate
                      </th>

                      <th className="px-4 py-3">
                        Driver
                      </th>

                      <th className="px-4 py-3">
                        Status
                      </th>

                      <th className="px-4 py-3">
                        Created At
                      </th>

                      <th className="px-4 py-3">
                        Action
                      </th>
                    </tr>

                  </thead>

                  <tbody className="divide-y divide-slate-100">

                    {recentQuery.data.data.map(
                      (ticket) => (
                        <tr
                          key={ticket.id}
                          className="hover:bg-slate-50"
                        >

                          <td className="px-4 py-4 font-medium text-slate-900">
                            {ticket.container_number}
                          </td>

                          <td className="px-4 py-4 text-slate-600">
                            {ticket.truck_plate}
                          </td>

                          <td className="px-4 py-4 text-slate-600">
                            {ticket.driver_name}
                          </td>

                          <td className="px-4 py-4">
                            <StatusBadge
                              status={ticket.status}
                            />
                          </td>

                          <td className="px-4 py-4 text-slate-500">
                            {formatDateTime(
                              ticket.created_at,
                            )}
                          </td>

                          <td className="px-4 py-4">

                            <Link
                              href={`/tickets/${ticket.id}`}
                              className="font-medium text-blue-600 hover:underline"
                            >
                              Details
                            </Link>

                          </td>

                        </tr>
                      ),
                    )}

                  </tbody>

                </table>

              </div>
            )}

        </CardContent>

      </Card>

    </>
  );
}