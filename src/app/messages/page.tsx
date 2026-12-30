import type { Metadata } from "next";
import { ComingSoonView } from "@/components/ComingSoonView";

export const metadata: Metadata = {
  title: "Messages — Keeraya",
  description: "Chat with nearby owners and borrowers on Keeraya.",
};

export default function MessagesPage() {
  return (
    <ComingSoonView
      title="Messages"
      description="Direct neighbourhood chat to coordinate pickup times, deposits, and handover photos is coming soon."
    />
  );
}
