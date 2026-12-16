import type { Metadata } from "next";

import { ScannerContent } from "@/features/scanner/scanner-content";

export const metadata: Metadata = {
  title: "Gate Scanner",
};

export default function ScannerPage() {
  return <ScannerContent />;
}