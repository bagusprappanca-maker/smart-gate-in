import type { Ticket } from "@/types/ticket";

export type IntegrationType =
  | "COARRI"
  | "BARRIER_GATE";

export type IntegrationStatus =
  | "PENDING"
  | "PROCESSING"
  | "SUCCESS"
  | "FAILED";

export interface IntegrationAttempt {
  id: number;
  attempt_number: number;
  request_payload: unknown;
  response_payload: unknown;
  response_status: number | null;
  duration_ms: number;
  error_message: string | null;
  attempted_at: string | null;
}

export interface IntegrationLog {
  id: number;
  ticket_id: number;
  integration_type: IntegrationType;
  idempotency_key: string;
  status: IntegrationStatus;
  retry_count: number;
  request_payload: unknown;
  response_payload: unknown;
  response_status: number | null;
  error_message: string | null;
  ticket: Ticket;
  attempts: IntegrationAttempt[];
  created_at: string | null;
  updated_at: string | null;
}

export interface IntegrationFilters {
  search?: string;
  ticket_id?: number;
  status?: IntegrationStatus;
  integration_type?: IntegrationType;
  page?: number;
  per_page?: number;
}