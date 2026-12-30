import type { Metadata } from "next";
import { ComingSoonView } from "@/components/ComingSoonView";

export const metadata: Metadata = {
  title: "Report a problem — Keeraya",
  description: "Report an issue with a listing, handover, or account.",
};

export default function ReportPage() {
  return (
    <ComingSoonView
      title="Report a problem"
      description="In-app issue reporting for handovers, damaged gear, and suspicious listings is coming soon."
    />
  );
}
