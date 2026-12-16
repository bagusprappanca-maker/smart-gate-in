"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";

import {
  Camera,
  Clock3,
  Maximize2,
  Truck,
  ImageOff,
} from "lucide-react";

import { captureService } from "@/services/capture.service";
import type { GateCapture } from "@/types/capture";

interface CaptureCardProps {
  capture: GateCapture;
  onPreview: (capture: GateCapture) => void;
}

export function CaptureCard({
  capture,
  onPreview,
}: CaptureCardProps) {
  const [imageError, setImageError] = useState(false);

  return (
    <article className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

      <button
        type="button"
        onClick={() => onPreview(capture)}
        className="group relative block aspect-video w-full overflow-hidden bg-slate-900"
        aria-label={`Preview capture ${capture.id}`}
      >
        {imageError ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-slate-400">
            <ImageOff className="h-8 w-8" />
            <span className="text-sm">Image unavailable</span>
          </div>
        ) : (
          <Image
            src={captureService.imageUrl(capture.id)}
            alt={`Gate capture ${capture.id}`}
            fill
            unoptimized
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-contain"
            onError={() => setImageError(true)}
          />
        )}

        <div className="absolute left-3 top-3 flex items-center gap-2 rounded-md bg-black/70 px-3 py-1.5 text-xs text-white">
          <Camera className="h-3.5 w-3.5" />
          {capture.camera_name}
        </div>

        <div className="absolute right-3 top-3 rounded-md bg-black/70 px-2 py-1 text-xs text-white">
          {capture.source}
        </div>

        <div className="absolute bottom-3 right-3 rounded-lg bg-black/60 p-2 text-white">
          <Maximize2 className="h-4 w-4" />
        </div>
      </button>

      <div className="space-y-4 p-4">

        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-semibold text-slate-900">
              {capture.ticket?.container_number ??
                `Ticket #${capture.ticket_id}`}
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              Capture #{capture.id}
            </p>
          </div>

          <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700">
            {capture.capture_type}
          </span>
        </div>

        <div className="space-y-2 text-sm text-slate-600">
          <div className="flex items-center gap-2">
            <Truck className="h-4 w-4 text-slate-400" />
            {capture.ticket?.truck_plate ?? "-"}
          </div>

          <div className="flex items-center gap-2">
            <Clock3 className="h-4 w-4 text-slate-400" />
            {capture.captured_at
              ? new Date(capture.captured_at).toLocaleString()
              : "-"}
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 pt-3">
          <Link
            href={`/tickets/${capture.ticket_id}`}
            className="text-sm font-medium text-blue-600 hover:text-blue-800"
          >
            View Ticket
          </Link>

          <span className="text-xs text-slate-500">
            {(capture.file_size / 1024).toFixed(1)} KB
          </span>
        </div>

      </div>
    </article>
  );
}