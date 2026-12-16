import { apiFetch } from "@/lib/api-client";

import type {
  IntegrationLog,
  IntegrationFilters,
} from "@/types/integration";

const endpoint = "/api/ops/integration-logs";

export const integrationService = {
  list(filters: IntegrationFilters = {}) {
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

    return apiFetch<IntegrationLog[]>(
      params ? `${endpoint}?${params}` : endpoint,
    );
  },
};