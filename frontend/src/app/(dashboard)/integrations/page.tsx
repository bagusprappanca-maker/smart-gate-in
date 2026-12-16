import type { Metadata } from "next";

import {
  IntegrationContent,
} from "@/features/integrations/integration-content";

export const metadata: Metadata = {
  title: "Integration Logs",
};

export default function IntegrationsPage() {
  return <IntegrationContent />;
}