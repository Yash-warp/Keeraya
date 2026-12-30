import type { Metadata } from "next";
import { ComingSoonView } from "@/components/ComingSoonView";

export const metadata: Metadata = {
  title: "Safety rules — Keeraya",
  description: "Keeraya community borrowing and lending safety guidelines.",
};

export default function SafetyRulesPage() {
  return (
    <ComingSoonView
      title="Safety rules"
      description="Detailed verification, handover photo checklists, and dispute guidelines are being published here soon."
      secondaryLink={{ label: "Back to home", href: "/#safety" }}
    />
  );
}
