import type { Metadata } from "next";
import { ComingSoonView } from "@/components/ComingSoonView";

export const metadata: Metadata = {
  title: "Contact — Keeraya",
  description: "Get in touch with the Keeraya team in Pune.",
};

export default function ContactPage() {
  return (
    <ComingSoonView
      title="Contact us"
      description="Direct support channels for neighbours and lenders in Pune are coming soon."
    />
  );
}
