import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { TicketDetail } from "@/features/tickets/ticket-detail";

import { LoadingState } from "@/components/shared/loading-state";

export const metadata: Metadata = {
  title: "Ticket Detail",
};

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

async function TicketDetailPageContent({
  params,
}: PageProps) {
  const { id } = await params;

  const ticketId = Number(id);

  if (
    !/^\d+$/.test(id) ||
    !Number.isSafeInteger(ticketId) ||
    ticketId <= 0
  ) {
    notFound();
  }

  return <TicketDetail id={ticketId} />;
}

export default function TicketDetailPage({
  params,
}: PageProps) {
  return (
    <Suspense
      fallback={
        <LoadingState message="Loading ticket..." />
      }
    >
      <TicketDetailPageContent params={params} />
    </Suspense>
  );
}