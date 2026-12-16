import { apiFetch } from "@/lib/api-client";

import type {
  GateCapture,
  CaptureFilters,
} from "@/types/capture";

const endpoint = "/api/ops/gate-captures";

export const captureService = {
  list(filters: CaptureFilters = {}) {
    const query = new URLSearchParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (
        value !== undefined &&
        value !== null &&
        value !== ""
      ) {
        query.set(key, String(value));
      }
    });

    const params = query.toString();

    return apiFetch<GateCapture[]>(
      params ? `${endpoint}?${params}` : endpoint,
    );
  },

  imageUrl(id: number) {
    return `${endpoint}/${id}/image`;
  },
};