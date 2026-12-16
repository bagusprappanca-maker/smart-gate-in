"use client";

import {
  useEffect,
  useState,
} from "react";

import {
  useQuery,
  keepPreviousData,
} from "@tanstack/react-query";

import Link from "next/link";

import {
  Webhook,
  CircleCheck,
  CircleX,
  Clock,
  RefreshCw,
  Search,
  Eye,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
} from "lucide-react";

import {
  integrationService,
} from "@/services/integration.service";

import type {
  IntegrationStatus,
  IntegrationType,
} from "@/types/integration";

import {
  IntegrationStatusBadge,
} from "./integration-status";

import {
  IntegrationDetail,
} from "./integration-detail";

export function IntegrationContent() {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [status, setStatus] =
    useState<IntegrationStatus | "">("");

  const [type, setType] =
    useState<IntegrationType | "">("");

  const [page, setPage] = useState(1);

  const [selectedId, setSelectedId] =
    useState<number | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 500);

    return () => clearTimeout(timer);
  }, [search]);

  const query = useQuery({
    queryKey: [
      "integration-logs",
      debouncedSearch,
      status,
      type,
      page,
    ],

    queryFn: () =>
      integrationService.list({
        search: debouncedSearch || undefined,
        status: status || undefined,
        integration_type: type || undefined,
        page,
        per_page: 10,
      }),

    placeholderData: keepPreviousData,

    staleTime: 15000,

    refetchOnWindowFocus: false,
  });

  const logs = query.data?.data ?? [];
  const meta = query.data?.meta;

  const selectedLog = logs.find(
    (log) => log.id === selectedId,
  );

  const stats = [
    {
      label: "Total Matching Logs",
      value: meta?.total ?? 0,
      icon: Webhook,
      color: "bg-blue-50 text-blue-600",
    },
    {
      label: "Success · This Page",
      value: logs.filter(
        (log) => log.status === "SUCCESS",
      ).length,
      icon: CircleCheck,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Waiting · This Page",
      value: logs.filter(
        (log) =>
          log.status === "PENDING" ||
          log.status === "PROCESSING",
      ).length,
      icon: Clock,
      color: "bg-amber-50 text-amber-600",
    },
    {
      label: "Failed · This Page",
      value: logs.filter(
        (log) => log.status === "FAILED",
      ).length,
      icon: CircleX,
      color: "bg-red-50 text-red-600",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Integration Logs
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Monitor asynchronous integration activities.
          </p>
        </div>

        <button
          type="button"
          disabled={query.isFetching}
          onClick={() => query.refetch()}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={
              query.isFetching ? "animate-spin" : ""
            }
          />

          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-sm text-slate-500">
                    {stat.label}
                  </p>

                  <p className="mt-2 text-3xl font-bold">
                    {query.isPending ? "-" : stat.value}
                  </p>
                </div>

                <div className={`rounded-xl p-3 ${stat.color}`}>
                  <Icon size={23} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="space-y-4 border-b border-slate-200 p-5">
          <div>
            <h2 className="font-semibold">
              Integration Activity
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Coarri webhook and barrier gate processing.
            </p>
          </div>

          <div className="flex flex-col gap-3 lg:flex-row">
            <div className="relative flex-1">
              <Search
                size={17}
                className="absolute left-3 top-3 text-slate-400"
              />

              <input
                value={search}
                maxLength={100}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setSelectedId(null);
                }}
                placeholder="Search ticket, container or plate..."
                aria-label="Search integration logs"
                className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500"
              />
            </div>

            <select
              value={type}
              aria-label="Integration type"
              onChange={(event) => {
                setType(
                  event.target.value as IntegrationType | "",
                );
                setPage(1);
                setSelectedId(null);
              }}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm"
            >
              <option value="">All Types</option>
              <option value="COARRI">Coarri</option>
              <option value="BARRIER_GATE">Barrier Gate</option>
            </select>

            <select
              value={status}
              aria-label="Integration status"
              onChange={(event) => {
                setStatus(
                  event.target.value as IntegrationStatus | "",
                );
                setPage(1);
                setSelectedId(null);
              }}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm"
            >
              <option value="">All Status</option>
              <option value="PENDING">Pending</option>
              <option value="PROCESSING">Processing</option>
              <option value="SUCCESS">Success</option>
              <option value="FAILED">Failed</option>
            </select>
          </div>
        </div>

        {query.isPending ? (
          <div className="flex items-center justify-center gap-3 p-12 text-sm text-slate-500">
            <LoaderCircle
              size={22}
              className="animate-spin text-blue-600"
            />

            Loading integration logs...
          </div>
        ) : query.isError ? (
          <div className="p-10 text-center">
            <p className="text-sm text-red-600">
              {query.error.message}
            </p>

            <button
              type="button"
              onClick={() => query.refetch()}
              className="mt-4 text-sm font-medium text-blue-600"
            >
              Try again
            </button>
          </div>
        ) : logs.length === 0 ? (
          <div className="p-12 text-center text-sm text-slate-500">
            No integration logs found.
          </div>
        ) : (
          <div
            className={`overflow-x-auto ${
              query.isPlaceholderData ? "opacity-60" : ""
            }`}
          >
            <table className="w-full whitespace-nowrap text-left text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500">
                <tr>
                  {[
                    "Integration",
                    "Ticket",
                    "Status",
                    "Retries",
                    "HTTP",
                    "Updated",
                    "Action",
                  ].map((label) => (
                    <th
                      key={label}
                      scope="col"
                      className="px-5 py-3 font-medium"
                    >
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {logs.map((log) => (
                  <tr
                    key={log.id}
                    className="hover:bg-slate-50"
                  >
                    <td className="px-5 py-4 font-medium">
                      {log.integration_type === "COARRI"
                        ? "Coarri"
                        : "Barrier Gate"}
                    </td>

                    <td className="px-5 py-4">
                      <Link
                        href={`/tickets/${log.ticket_id}`}
                        className="font-medium text-blue-600 hover:underline"
                      >
                        {log.ticket.container_number}
                      </Link>

                      <p className="mt-1 text-xs text-slate-500">
                        Ticket #{log.ticket_id}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <IntegrationStatusBadge
                        status={log.status}
                      />
                    </td>

                    <td className="px-5 py-4">
                      {log.retry_count}
                    </td>

                    <td className="px-5 py-4">
                      {log.response_status ?? "-"}
                    </td>

                    <td className="px-5 py-4 text-xs text-slate-500">
                      {log.updated_at
                        ? new Date(log.updated_at).toLocaleString()
                        : "-"}
                    </td>

                    <td className="px-5 py-4">
                      <button
                        type="button"
                        disabled={query.isPlaceholderData}
                        onClick={() => setSelectedId(log.id)}
                        className="inline-flex items-center gap-2 rounded-md border border-slate-200 px-3 py-2 text-xs hover:bg-slate-100 disabled:opacity-50"
                      >
                        <Eye size={15} />

                        Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {meta && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 p-4">
            <p className="text-sm text-slate-500">
              {meta.total} matching logs
            </p>

            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Previous page"
                disabled={page <= 1 || query.isFetching}
                onClick={() => {
                  setPage((value) => value - 1);
                  setSelectedId(null);
                }}
                className="rounded-lg border p-2 disabled:opacity-40"
              >
                <ChevronLeft size={17} />
              </button>

              <span className="text-sm">
                {meta.current_page} / {meta.last_page}
              </span>

              <button
                type="button"
                aria-label="Next page"
                disabled={
                  page >= meta.last_page ||
                  query.isFetching
                }
                onClick={() => {
                  setPage((value) => value + 1);
                  setSelectedId(null);
                }}
                className="rounded-lg border p-2 disabled:opacity-40"
              >
                <ChevronRight size={17} />
              </button>
            </div>
          </div>
        )}
      </section>

      {selectedLog && !query.isPlaceholderData && (
        <IntegrationDetail
          log={selectedLog}
          onClose={() => setSelectedId(null)}
        />
      )}
    </div>
  );
}