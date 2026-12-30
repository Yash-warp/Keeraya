import type { Metadata } from "next";
import { ComingSoonView } from "@/components/ComingSoonView";

export const metadata: Metadata = {
  title: "My requests — Keeraya",
  description: "Track your active borrow requests and upcoming pickups.",
};

export default function RequestsPage() {
  return (
    <ComingSoonView
      title="My requests"
      description="Live status for your pending borrow requests, owner replies, and handover schedules will appear here soon."
    />
  );
}
