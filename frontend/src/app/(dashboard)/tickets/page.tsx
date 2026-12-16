import type { Metadata } from "next";

import { TicketList } from "@/features/tickets/ticket-list";

export const metadata: Metadata = {
  title: "Ticket Management",
};

export default function TicketsPage() {
  return <TicketList />;
}