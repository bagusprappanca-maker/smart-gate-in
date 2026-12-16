import type { Metadata } from "next";

import { TicketForm } from "@/features/tickets/ticket-form";

export const metadata: Metadata = {
  title: "Create Ticket",
};

export default function CreateTicketPage() {
  return <TicketForm />;
}