import { apiFetch } from "@/lib/api-client";

import type {
  Ticket,
  TicketFilters,
  CreateTicketPayload,
  ScanTicketPayload,
} from "@/types/ticket";

const endpoint = "/api/ops/tickets";

export const ticketService = {
  list(filters: TicketFilters = {}) {
    const query = new URLSearchParams();

    Object.entries(filters).forEach(
      ([key, value]) => {
        if (
          value !== undefined &&
          value !== null &&
          value !== ""
        ) {
          query.set(key, String(value));
        }
      },
    );

    const params = query.toString();

    return apiFetch<Ticket[]>(
      params ? `${endpoint}?${params}` : endpoint,
    );
  },

  detail(id: number) {
    return apiFetch<Ticket>(`${endpoint}/${id}`);
  },

  create(payload: CreateTicketPayload) {
    return apiFetch<Ticket>(endpoint, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  scan(payload: ScanTicketPayload) {
    return apiFetch<Ticket>("/api/ops/gate/scan", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  pdfUrl(id: number) {
    return `${endpoint}/${id}/pdf`;
  },

  async statistics() {
    const [all, pending, scanned] = await Promise.all([
      this.list({ per_page: 1 }),

      this.list({
        status: "PENDING",
        per_page: 1,
      }),

      this.list({
        status: "SCANNED_IN",
        per_page: 1,
      }),
    ]);

    if (!all.meta || !pending.meta || !scanned.meta) {
      throw new Error("Invalid pagination metadata.");
    }

    return {
      total: all.meta.total,
      pending: pending.meta.total,
      scanned: scanned.meta.total,
    };
  },
};