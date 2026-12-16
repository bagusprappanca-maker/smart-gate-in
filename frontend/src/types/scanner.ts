import type { Ticket } from "@/types/ticket";

export type ScanOutcome =
  | "ACCEPTED"
  | "ALREADY_SCANNED"
  | "REJECTED"
  | "ERROR";

export interface ScanResult {
  id: string;
  ticketCode: string;
  outcome: ScanOutcome;
  message: string;
  ticket?: Ticket;
  timestamp: string;
}