import type { Metadata } from "next";
import { ComingSoonView } from "@/components/ComingSoonView";

export const metadata: Metadata = {
  title: "Settings — Keeraya",
  description: "Manage your Keeraya profile, verification, and pickup area.",
};

export default function SettingsPage() {
  return (
    <ComingSoonView
      title="Settings"
      description="Account verification, notification preferences, and default pickup settings are coming soon."
    />
  );
}
