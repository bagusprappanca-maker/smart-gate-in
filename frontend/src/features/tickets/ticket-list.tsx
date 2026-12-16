"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
  Plus,
  Search,
  RefreshCw,
  Ticket as TicketIcon,
} from "lucide-react";

import {
  keepPreviousData,
  useQuery,
} from "@tanstack/react-query";

import { ticketService } from "@/services/ticket.service";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";

import { PageHeader } from "@/components/shared/page-header";
import { LoadingState } from "@/components/shared/loading-state";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Pagination } from "@/components/shared/pagination";

import { TicketTable } from "./ticket-table";

import type { TicketStatus } from "@/types/ticket";

export function TicketList() {
  const [search, setSearch] = useState("");

  const [debouncedSearch, setDebouncedSearch] =
    useState("");

  const [status, setStatus] =
    useState<TicketStatus | "">("");

  const [page, setPage] = useState(1);

  const [perPage, setPerPage] = useState(10);

  const [sort, setSort] = useState("created_at");

  const [direction, setDirection] =
    useState<"asc" | "desc">("desc");

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 400);

    return () => clearTimeout(timer);
  }, [search]);

  const filters = {
    search: debouncedSearch || undefined,
    status: status || undefined,
    page,
    per_page: perPage,
    sort,
    direction,
  };

  const ticketsQuery = useQuery({
    queryKey: ["tickets", "list", filters],
    queryFn: () => ticketService.list(filters),
    placeholderData: keepPreviousData,
  });

  function resetFilters() {
    setSearch("");
    setDebouncedSearch("");
    setStatus("");
    setPage(1);
    setPerPage(10);
    setSort("created_at");
    setDirection("desc");
  }

  const selectClass =
    "h-11 rounded-lg border border-slate-300 " +
    "bg-white px-3 text-sm text-slate-700 " +
    "outline-none focus:border-blue-600";

  return (
    <>

      <PageHeader
        title="Ticket Management"
        description="Manage container and vehicle entry permits."
        actions={
          <>
            <Button
              variant="secondary"
              loading={ticketsQuery.isFetching}
              onClick={() => ticketsQuery.refetch()}
            >
              {!ticketsQuery.isFetching && (
                <RefreshCw size={16} />
              )}
              Refresh
            </Button>

            <Link
              href="/tickets/create"
              className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              <Plus size={18} />
              Create Ticket
            </Link>
          </>
        }
      />

      <Card>

        <div className="p-5">

          <div className="mb-5 flex items-center gap-3">

            <div className="rounded-lg bg-blue-50 p-2.5 text-blue-600">
              <TicketIcon size={22} />
            </div>

            <div>
              <h2 className="font-semibold text-slate-900">
                Gate Pass Records
              </h2>

              <p className="text-sm text-slate-500">
                {ticketsQuery.data?.meta?.total ?? 0} tickets found
              </p>
            </div>

          </div>

          <div className="flex flex-wrap items-center gap-3">

            <div className="relative min-w-56 flex-1">

              <Search
                size={18}
                className="pointer-events-none absolute left-3 top-3 text-slate-400"
              />

              <Input
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Search ticket, container, truck..."
                aria-label="Search tickets"
                className="pl-10"
              />

            </div>

            <select
              aria-label="Filter ticket status"
              value={status}
              onChange={(event) => {
                setStatus(
                  event.target.value as TicketStatus | "",
                );
                setPage(1);
              }}
              className={selectClass}
            >
              <option value="">All statuses</option>
              <option value="PENDING">Pending</option>
              <option value="SCANNED_IN">Scanned In</option>
            </select>

            <select
              aria-label="Sort tickets"
              value={`${sort}:${direction}`}
              onChange={(event) => {
                const [field, order] =
                  event.target.value.split(":");

                setSort(field);
                setDirection(order as "asc" | "desc");
                setPage(1);
              }}
              className={selectClass}
            >
              <option value="created_at:desc">
                Newest first
              </option>

              <option value="created_at:asc">
                Oldest first
              </option>

              <option value="container_number:asc">
                Container A–Z
              </option>

              <option value="container_number:desc">
                Container Z–A
              </option>
            </select>

            <select
              aria-label="Records per page"
              value={perPage}
              onChange={(event) => {
                setPerPage(Number(event.target.value));
                setPage(1);
              }}
              className={selectClass}
            >
              <option value={5}>5 / page</option>
              <option value={10}>10 / page</option>
              <option value={20}>20 / page</option>
              <option value={50}>50 / page</option>
            </select>

            <Button
              variant="ghost"
              onClick={resetFilters}
            >
              Reset
            </Button>

          </div>

        </div>

        {ticketsQuery.isPending && (
          <div className="p-5">
            <LoadingState message="Loading tickets..." />
          </div>
        )}

        {ticketsQuery.isError && (
          <div className="p-5">
            <ErrorState
              message={ticketsQuery.error.message}
              onRetry={() => ticketsQuery.refetch()}
            />
          </div>
        )}

        {ticketsQuery.data && !ticketsQuery.isError && (
          <>

            {ticketsQuery.data.data.length > 0 ? (
              <TicketTable
                tickets={ticketsQuery.data.data}
              />
            ) : (
              <div className="p-5">
                <EmptyState
                  title="No tickets found"
                  description="Try changing your search or filter."
                />
              </div>
            )}

            {ticketsQuery.data.meta && (
              <Pagination
                meta={ticketsQuery.data.meta}
                onPageChange={setPage}
                disabled={ticketsQuery.isFetching}
              />
            )}

          </>
        )}

      </Card>

    </>
  );
}