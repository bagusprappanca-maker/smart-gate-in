export type CaptureType =
  | "FRONT"
  | "REAR"
  | "PLATE"
  | "CONTAINER";

export type CaptureSource =
  | "MOCK"
  | "WEBCAM"
  | "CCTV";

export interface CaptureTicket {
  id: number;
  ticket_code: string;
  container_number: string;
  truck_plate: string;
  driver_name: string;
}

export interface GateCapture {
  id: number;
  ticket_id: number;
  camera_name: string;
  capture_type: CaptureType;
  source: CaptureSource;
  mime_type: string;
  file_size: number;
  image_url: string;
  captured_at: string | null;
  ticket?: CaptureTicket;
}

export interface CaptureFilters {
  search?: string;
  ticket_id?: number;
  camera_name?: string;
  capture_type?: CaptureType;
  source?: CaptureSource;
  page?: number;
  per_page?: number;
}