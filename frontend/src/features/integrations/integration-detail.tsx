"use client";

import {
  CircleCheck,
  CircleX,
  Clock,
  X,
} from "lucide-react";

import type {
  IntegrationLog,
} from "@/types/integration";

import {
  IntegrationStatusBadge,
} from "./integration-status";

function formatDate(value: string | null) {
  return value
    ? new Date(value).toLocaleString()
    : "-";
}

function JsonPayload({
  title,
  payload,
}: {
  title: string;
  payload: unknown;
}) {
  return (
    <details className="rounded-lg border border-slate-200">
      <summary className="cursor-pointer p-3 text-sm font-medium">
        {title}
      </summary>

      <pre className="max-h-72 overflow-auto rounded-b-lg bg-slate-950 p-4 text-xs text-slate-200">
        {JSON.stringify(payload, null, 2) ?? "null"}
      </pre>
    </details>
  );
}

export function IntegrationDetail({
  log,
  onClose,
}: {
  log: IntegrationLog;
  onClose: () => void;
}) {
  return (
    <section
      className="rounded-xl border border-slate-200 bg-white shadow-sm"
      aria-label="Integration details"
    >
      <div className="flex items-start justify-between border-b border-slate-200 p-5">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Integration Details #{log.id}
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            {log.integration_type}
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close details"
          className="rounded-lg p-2 hover:bg-slate-100"
        >
          <X size={20} />
        </button>
      </div>

      <div className="space-y-6 p-5">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-slate-500">Status</p>

            <div className="mt-1">
              <IntegrationStatusBadge status={log.status} />
            </div>
          </div>

          <div>
            <p className="text-xs text-slate-500">
              HTTP Response
            </p>

            <p className="mt-1 font-semibold">
              {log.response_status ?? "-"}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500">
              Retry Count
            </p>

            <p className="mt-1 font-semibold">
              {log.retry_count}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500">
              Total Attempts
            </p>

            <p className="mt-1 font-semibold">
              {log.attempts.length}
            </p>
          </div>
        </div>

        <div className="space-y-3 rounded-lg bg-slate-50 p-4 text-sm">
          <div>
            <p className="text-xs text-slate-500">
              Ticket Code
            </p>

            <p className="break-all font-mono">
              {log.ticket.ticket_code}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500">
              Container Number
            </p>

            <p>{log.ticket.container_number}</p>
          </div>

          <div>
            <p className="text-xs text-slate-500">
              Idempotency Key
            </p>

            <p className="break-all font-mono">
              {log.idempotency_key}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500">
              Last Updated
            </p>

            <p>{formatDate(log.updated_at)}</p>
          </div>
        </div>

        {log.error_message && (
          <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {log.error_message}
          </div>
        )}

        <div className="space-y-2">
          <JsonPayload
            title="Request Payload"
            payload={log.request_payload}
          />

          <JsonPayload
            title="Response Payload"
            payload={log.response_payload}
          />
        </div>

        <div>
          <h3 className="mb-4 font-semibold">
            Integration Attempts
          </h3>

          {log.attempts.length === 0 && (
            <p className="text-sm text-slate-500">
              No attempts recorded yet.
            </p>
          )}

          <div className="space-y-3">
            {log.attempts.map((attempt) => {
              const success =
                attempt.response_status !== null &&
                attempt.response_status >= 200 &&
                attempt.response_status < 300 &&
                !attempt.error_message;

              const Icon = success
                ? CircleCheck
                : CircleX;

              return (
                <div
                  key={attempt.id}
                  className="space-y-3 rounded-lg border border-slate-200 p-4"
                >
                  <div className="flex items-center gap-3">
                    <Icon
                      size={21}
                      className={
                        success
                          ? "text-emerald-600"
                          : "text-red-600"
                      }
                    />

                    <div className="flex-1">
                      <p className="text-sm font-semibold">
                        Attempt {attempt.attempt_number}
                      </p>

                      <p className="text-xs text-slate-500">
                        {formatDate(attempt.attempted_at)}
                      </p>
                    </div>

                    <span
                      className={`text-sm font-semibold ${
                        success
                          ? "text-emerald-700"
                          : "text-red-700"
                      }`}
                    >
                      HTTP {attempt.response_status ?? "-"}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Clock size={14} />

                    {attempt.duration_ms} ms
                  </div>

                  {attempt.error_message && (
                    <p className="rounded-md bg-red-50 p-2 text-xs text-red-700">
                      {attempt.error_message}
                    </p>
                  )}

                  <JsonPayload
                    title="Attempt Request"
                    payload={attempt.request_payload}
                  />

                  <JsonPayload
                    title="Attempt Response"
                    payload={attempt.response_payload}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}