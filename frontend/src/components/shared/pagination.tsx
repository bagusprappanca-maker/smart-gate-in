"use client";

import {
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import type { PaginationMeta } from "@/types/api";

interface PaginationProps {
  meta: PaginationMeta;
  onPageChange: (page: number) => void;
  disabled?: boolean;
}

export function Pagination({
  meta,
  onPageChange,
  disabled = false,
}: PaginationProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 px-5 py-4">

      <p className="text-sm text-slate-500">
        Showing {meta.from ?? 0}–{meta.to ?? 0} of{" "}
        {meta.total} records
      </p>

      <div className="flex items-center gap-2">

        <Button
          variant="secondary"
          disabled={
            disabled || meta.current_page <= 1
          }
          onClick={() =>
            onPageChange(meta.current_page - 1)
          }
          aria-label="Previous page"
          className="px-3"
        >
          <ChevronLeft size={17} />
        </Button>

        <span className="px-2 text-sm text-slate-600">
          Page {meta.current_page} of {meta.last_page}
        </span>

        <Button
          variant="secondary"
          disabled={
            disabled ||
            meta.current_page >= meta.last_page
          }
          onClick={() =>
            onPageChange(meta.current_page + 1)
          }
          aria-label="Next page"
          className="px-3"
        >
          <ChevronRight size={17} />
        </Button>

      </div>
    </div>
  );
}