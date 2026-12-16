"use client";

import { useEffect, useState } from "react";

import {
  keepPreviousData,
  useQuery,
} from "@tanstack/react-query";

import {
  Camera,
  Images,
  RefreshCw,
  Search,
  ChevronLeft,
  ChevronRight,
  Loader2,
  AlertCircle,
} from "lucide-react";

import { captureService } from "@/services/capture.service";

import type {
  GateCapture,
  CaptureType,
  CaptureSource,
} from "@/types/capture";

import { CaptureCard } from "./capture-card";
import { CapturePreview } from "./capture-preview";

export function CapturesContent() {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [captureType, setCaptureType] = useState<CaptureType | "">("");
  const [source, setSource] = useState<CaptureSource | "">("");
  const [camera, setCamera] = useState("");
  const [page, setPage] = useState(1);

  const [preview, setPreview] = useState<GateCapture | null>(null);

  const perPage = 6;

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 500);

    return () => window.clearTimeout(timer);
  }, [search]);

  const capturesQuery = useQuery({
    queryKey: [
      "gate-captures",
      debouncedSearch,
      captureType,
      source,
      camera,
      page,
    ],

    queryFn: () =>
      captureService.list({
        search: debouncedSearch || undefined,
        capture_type: captureType || undefined,
        source: source || undefined,
        camera_name: camera || undefined,
        page,
        per_page: perPage,
      }),

    placeholderData: keepPreviousData,
    staleTime: 15000,
    refetchOnWindowFocus: false,
  });

  const captures = capturesQuery.data?.data ?? [];
  const meta = capturesQuery.data?.meta;

  const selectClass =
    "rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-500";

  return (
    <div className="space-y-6">

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            CCTV Monitoring
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Monitor captured vehicles and gate entry evidence.
          </p>
        </div>

        <button
          type="button"
          disabled={capturesQuery.isFetching}
          onClick={() => capturesQuery.refetch()}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw
            className={`h-4 w-4 ${
              capturesQuery.isFetching ? "animate-spin" : ""
            }`}
          />
          Refresh
        </button>
      </div>

      <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4">
        <Camera className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" />

        <div>
          <h2 className="text-sm font-semibold text-blue-900">
            Camera Simulation Mode
          </h2>

          <p className="mt-1 text-sm text-blue-700">
            Vehicle snapshots are generated asynchronously after
            successful Gate-In validation. No physical CCTV
            connection is required.
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          {
            label: "Matching Captures",
            value: meta?.total ?? 0,
          },
          {
            label: "Front Captures · This Page",
            value: captures.filter(
              (capture) => capture.capture_type === "FRONT",
            ).length,
          },
          {
            label: "Mock Captures · This Page",
            value: captures.filter(
              (capture) => capture.source === "MOCK",
            ).length,
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div>
              <p className="text-sm text-slate-500">
                {stat.label}
              </p>

              <p className="mt-2 text-3xl font-bold text-slate-900">
                {capturesQuery.isPending ? "—" : stat.value}
              </p>
            </div>

            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <Camera className="h-5 w-5" />
            </div>
          </div>
        ))}
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <Images className="h-5 w-5 text-slate-500" />

          <h2 className="font-semibold text-slate-900">
            Capture Gallery
          </h2>
        </div>

        <div className="flex flex-col gap-3 xl:flex-row">

          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search container, plate or ticket..."
              aria-label="Search captures"
              className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <select
            value={camera}
            aria-label="Filter camera"
            className={selectClass}
            onChange={(event) => {
              setCamera(event.target.value);
              setPage(1);
            }}
          >
            <option value="">All Cameras</option>
            <option value="GATE-IN-CAM-01">Gate Camera 01</option>
          </select>

          <select
            value={captureType}
            aria-label="Filter capture type"
            className={selectClass}
            onChange={(event) => {
              setCaptureType(event.target.value as CaptureType | "");
              setPage(1);
            }}
          >
            <option value="">All Types</option>
            <option value="FRONT">Front</option>
            <option value="REAR">Rear</option>
            <option value="PLATE">Plate</option>
            <option value="CONTAINER">Container</option>
          </select>

          <select
            value={source}
            aria-label="Filter source"
            className={selectClass}
            onChange={(event) => {
              setSource(event.target.value as CaptureSource | "");
              setPage(1);
            }}
          >
            <option value="">All Sources</option>
            <option value="MOCK">Mock</option>
            <option value="WEBCAM">Webcam</option>
            <option value="CCTV">CCTV</option>
          </select>

        </div>
      </section>

      {capturesQuery.isPending ? (
        <div className="flex min-h-64 flex-col items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white">
          <Loader2 className="h-7 w-7 animate-spin text-blue-600" />
          <p className="text-sm text-slate-500">
            Loading gate captures...
          </p>
        </div>
      ) : capturesQuery.isError ? (
        <div className="flex min-h-64 flex-col items-center justify-center gap-3 rounded-xl border border-red-200 bg-white p-6">
          <AlertCircle className="h-8 w-8 text-red-500" />

          <p className="text-sm text-slate-600">
            {capturesQuery.error.message}
          </p>

          <button
            type="button"
            onClick={() => capturesQuery.refetch()}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white"
          >
            Try Again
          </button>
        </div>
      ) : captures.length === 0 ? (
        <div className="flex min-h-64 flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-slate-300 bg-white">
          <Camera className="h-10 w-10 text-slate-300" />

          <h3 className="font-semibold text-slate-700">
            No captures found
          </h3>

          <p className="text-sm text-slate-500">
            Try adjusting the filters or scan a new ticket.
          </p>
        </div>
      ) : (
        <div
          className={`grid gap-5 md:grid-cols-2 2xl:grid-cols-3 ${
            capturesQuery.isPlaceholderData ? "opacity-60" : ""
          }`}
        >
          {captures.map((capture) => (
            <CaptureCard
              key={capture.id}
              capture={capture}
              onPreview={setPreview}
            />
          ))}
        </div>
      )}

      {meta && !capturesQuery.isError && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4">

          <p className="text-sm text-slate-500">
            Showing {meta.from ?? 0}–{meta.to ?? 0} of{" "}
            {meta.total} captures
          </p>

          <div className="flex items-center gap-3">
            <button
              type="button"
              disabled={page <= 1 || capturesQuery.isFetching}
              onClick={() => setPage((current) => current - 1)}
              className="rounded-lg border border-slate-300 p-2 text-slate-600 disabled:opacity-40"
              aria-label="Previous page"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <span className="text-sm text-slate-600">
              Page {meta.current_page} of {meta.last_page}
            </span>

            <button
              type="button"
              disabled={
                page >= meta.last_page ||
                capturesQuery.isFetching
              }
              onClick={() => setPage((current) => current + 1)}
              className="rounded-lg border border-slate-300 p-2 text-slate-600 disabled:opacity-40"
              aria-label="Next page"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {preview && (
        <CapturePreview
          capture={preview}
          onClose={() => setPreview(null)}
        />
      )}

    </div>
  );
}