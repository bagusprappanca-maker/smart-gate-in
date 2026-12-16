"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { Camera, X, ExternalLink } from "lucide-react";

import type { GateCapture } from "@/types/capture";
import { captureService } from "@/services/capture.service";

interface CapturePreviewProps {
  capture: GateCapture;
  onClose: () => void;
}

export function CapturePreview({
  capture,
  onClose,
}: CapturePreviewProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    dialog?.showModal();

    return () => {
      dialog?.close();
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="fixed inset-0 m-auto max-h-[90vh] w-[95%] max-w-5xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-0 shadow-2xl backdrop:bg-slate-950/70"
    >
      <div className="flex items-center justify-between border-b border-slate-200 p-5">
        <div className="flex items-center gap-3">
          <Camera className="h-6 w-6 text-blue-600" />

          <div>
            <h2 className="font-semibold text-slate-900">
              Capture Preview
            </h2>

            <p className="text-sm text-slate-500">
              {capture.camera_name} · #{capture.id}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close preview"
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="relative aspect-video bg-slate-950">
        <Image
          src={captureService.imageUrl(capture.id)}
          alt={`Gate capture ${capture.id}`}
          fill
          unoptimized
          sizes="95vw"
          className="object-contain"
        />
      </div>

      <div className="grid gap-5 p-5 sm:grid-cols-2 lg:grid-cols-3">
        {[
          ["Container Number", capture.ticket?.container_number],
          ["Truck Plate", capture.ticket?.truck_plate],
          ["Driver Name", capture.ticket?.driver_name],
          ["Capture Type", capture.capture_type],
          ["Source", capture.source],
          [
            "Captured At",
            capture.captured_at
              ? new Date(capture.captured_at).toLocaleString()
              : "-",
          ],
        ].map(([label, value]) => (
          <div key={label}>
            <p className="text-xs text-slate-500">{label}</p>
            <p className="mt-1 text-sm font-medium text-slate-900">
              {value ?? "-"}
            </p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap justify-end gap-3 border-t border-slate-200 p-5">
        <Link
          href={`/tickets/${capture.ticket_id}`}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
        >
          View Ticket
        </Link>

        <a
          href={captureService.imageUrl(capture.id)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
        >
          <ExternalLink className="h-4 w-4" />
          Open Original
        </a>
      </div>
    </dialog>
  );
}