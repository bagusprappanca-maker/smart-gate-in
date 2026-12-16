"use client";

import {
  useRef,
  useState,
  type FormEvent,
} from "react";

import {
  ScanLine,
  Loader2,
  Keyboard,
  ShieldCheck,
  RotateCcw,
} from "lucide-react";

import { useQueryClient } from "@tanstack/react-query";

import { ApiError } from "@/lib/api-client";
import { ticketService } from "@/services/ticket.service";

import type { ScanResult } from "@/types/scanner";

import { ScanResultCard } from "./scan-result";
import { ScanHistory } from "./scan-history";

export function ScannerContent() {
  const [ticketCode, setTicketCode] = useState("");
  const [isScanning, setIsScanning] = useState(false);

  const [result, setResult] =
    useState<ScanResult | null>(null);

  const [history, setHistory] =
    useState<ScanResult[]>([]);

  const inputRef = useRef<HTMLInputElement>(null);
  const scanningRef = useRef(false);

  const queryClient = useQueryClient();

  function recordResult(item: ScanResult) {
    setResult(item);

    setHistory((previous) =>
      [item, ...previous].slice(0, 10),
    );
  }

  async function handleScan(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const code = ticketCode.trim().toUpperCase();

    if (!code || scanningRef.current) {
      return;
    }

    scanningRef.current = true;
    setIsScanning(true);
    setResult(null);

    const baseResult = {
      id: crypto.randomUUID(),
      ticketCode: code,
      timestamp: new Date().toISOString(),
    };

    try {
      const response = await ticketService.scan({
        ticket_code: code,
      });

      recordResult({
        ...baseResult,
        outcome: "ACCEPTED",
        message: response.message,
        ticket: response.data,
      });

      // Mark existing query data as stale.
      // Avoid blocking the scanner with background refetches.
      void queryClient.invalidateQueries({
        refetchType: "none",
      });

    } catch (error) {
      if (error instanceof ApiError) {
        const outcome =
          error.code === "ALREADY_SCANNED"
            ? "ALREADY_SCANNED"
            : error.status === 404 ||
                error.status === 422
              ? "REJECTED"
              : "ERROR";

        recordResult({
          ...baseResult,
          outcome,
          message: error.message,
        });
      } else {
        recordResult({
          ...baseResult,
          outcome: "ERROR",
          message:
            "Unable to confirm the scan. Check the connection and ticket status.",
        });
      }
    } finally {
      scanningRef.current = false;
      setIsScanning(false);
      setTicketCode("");

      requestAnimationFrame(() => {
        inputRef.current?.focus();
      });
    }
  }

  return (
    <div className="space-y-6">

      {/* Page Header */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Gate Scanner
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Validate incoming container gate passes.
          </p>
        </div>

        <div
          className={`flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium ${
            isScanning
              ? "bg-blue-50 text-blue-700"
              : "bg-emerald-50 text-emerald-700"
          }`}
        >
          <span
            className={`h-2 w-2 rounded-full ${
              isScanning
                ? "animate-pulse bg-blue-500"
                : "bg-emerald-500"
            }`}
          />

          {isScanning ? "Processing scan" : "Scanner ready"}
        </div>

      </div>

      {/* Scanner and Result */}

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-2">

        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">

          <div className="mb-8 flex flex-col items-center text-center">

            <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
              <ScanLine size={42} />
            </div>

            <h2 className="text-xl font-bold text-slate-900">
              Scan Gate Pass
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Scan a QR code or enter a ticket code manually.
            </p>

          </div>

          <form
            onSubmit={handleScan}
            className="space-y-4"
          >

            <div>
              <label
                htmlFor="ticket-code"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Ticket Code
              </label>

              <input
                ref={inputRef}
                id="ticket-code"
                type="text"
                value={ticketCode}
                onChange={(event) =>
                  setTicketCode(event.target.value.toUpperCase())
                }
                placeholder="SGI-DEMO-0001"
                autoComplete="off"
                spellCheck={false}
                maxLength={40}
                disabled={isScanning}
                autoFocus
                required
                className="w-full rounded-lg border border-slate-300 px-4 py-3 font-mono text-sm uppercase outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
              />

            </div>

            <button
              type="submit"
              disabled={isScanning || !ticketCode.trim()}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >

              {isScanning ? (
                <Loader2
                  size={18}
                  className="animate-spin"
                />
              ) : (
                <ScanLine size={18} />
              )}

              {isScanning
                ? "Validating ticket..."
                : "Scan Ticket"}

            </button>

            <button
              type="button"
              disabled={isScanning}
              onClick={() => {
                setTicketCode("");
                setResult(null);
                inputRef.current?.focus();
              }}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-3 text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
              <RotateCcw size={16} />
              Reset Scanner
            </button>

          </form>

          <div className="mt-6 flex items-start gap-3 rounded-lg bg-slate-50 p-4">

            <Keyboard
              size={20}
              className="shrink-0 text-slate-500"
            />

            <div>
              <p className="text-sm font-medium text-slate-700">
                Keyboard Scanner Mode
              </p>

              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                Supports QR scanners configured as keyboard
                input with an Enter suffix. Manual entry
                is also supported.
              </p>
            </div>

          </div>

          <div className="mt-4 flex items-center gap-2 text-xs text-emerald-700">

            <ShieldCheck size={16} />

            Server-side validation and duplicate protection

          </div>

        </section>

        <ScanResultCard result={result} />

      </div>

      {/* Scan History */}

      <ScanHistory items={history} />

    </div>
  );
}