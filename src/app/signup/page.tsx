import React, { Suspense } from "react";
import type { Metadata } from "next";
import { SignupClient } from "@/components/SignupClient";

export const metadata: Metadata = {
  title: "Sign up — Keeraya",
  description: "Create your Keeraya account — opening soon.",
};

export default function SignupPage() {
  return (
    <Suspense fallback={<div className="min-h-screen w-full bg-[#FAFAFA]" />}>
      <SignupClient />
    </Suspense>
  );
}
