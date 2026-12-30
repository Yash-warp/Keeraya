import type { Metadata } from "next";
import { ComingSoonView } from "@/components/ComingSoonView";

export const metadata: Metadata = {
  title: "Prohibited items — Keeraya",
  description: "Items not allowed on Keeraya.",
};

export default function ProhibitedItemsPage() {
  return (
    <ComingSoonView
      title="Prohibited items"
      description="Our full list of restricted or unsafe items that cannot be listed on Keeraya is coming soon."
    />
  );
}
