import type { Metadata } from "next";
import { ComingSoonView } from "@/components/ComingSoonView";

export const metadata: Metadata = {
  title: "Terms of service — Keeraya",
  description: "Keeraya platform terms of service.",
};

export default function TermsPage() {
  return (
    <ComingSoonView
      title="Terms of service"
      description="Our full terms covering peer-to-peer rentals, handovers, and local community expectations are coming soon."
    />
  );
}
