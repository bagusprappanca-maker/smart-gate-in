export type TicketStatus = "PENDING" | "SCANNED_IN";

export interface Ticket {
  id: number;
  ticket_code: string;
  container_number: string;
  truck_plate: string;
  driver_name: string;
  status: TicketStatus;
  pdf_url: string;
  scanned_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateTicketPayload {
  container_number: string;
  truck_plate: string;
  driver_name: string;
}

export interface TicketFilters {
  search?: string;
  status?: TicketStatus;
  page?: number;
  per_page?: number;
  sort?: string;
  direction?: "asc" | "desc";
}

export interface ScanTicketPayload {
  ticket_code: string;
}