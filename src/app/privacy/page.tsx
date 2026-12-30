import type { Metadata } from "next";
import { ComingSoonView } from "@/components/ComingSoonView";

export const metadata: Metadata = {
  title: "Privacy policy — Keeraya",
  description: "Keeraya privacy policy.",
};

export default function PrivacyPage() {
  return (
    <ComingSoonView
      title="Privacy policy"
      description="Details on how we protect your phone number, location radius, and handover photos are coming soon."
    />
  );
}
