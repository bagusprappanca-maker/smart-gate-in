import type { Metadata } from "next";

import { CapturesContent } from "@/features/captures/captures-content";

export const metadata: Metadata = {
  title: "CCTV Monitoring",
};

export default function CapturesPage() {
  return <CapturesContent />;
}