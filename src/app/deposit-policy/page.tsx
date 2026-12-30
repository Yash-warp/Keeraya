import type { Metadata } from "next";
import { ComingSoonView } from "@/components/ComingSoonView";

export const metadata: Metadata = {
  title: "Deposit and damage policy — Keeraya",
  description: "Keeraya refundable deposit and damage resolution policy.",
};

export default function DepositPolicyPage() {
  return (
    <ComingSoonView
      title="Deposit & damage policy"
      description="Clear guidelines on upfront deposits, normal wear and tear, and return inspection disputes are coming soon."
    />
  );
}
