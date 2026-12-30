import React, { Suspense } from "react";
import type { Metadata } from "next";
import { BrowseClient, BrowseGridSkeleton } from "@/components/BrowseClient";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "Browse items — Keeraya",
  description:
    "Browse cameras, tools, cycles, gaming gear, books, lab gear, speakers, and camping equipment near Pune.",
};

export default function BrowsePage() {
  return (
    <div className="flex min-h-screen w-full flex-col bg-[#FAFAFA] text-[#141416]">
      <main className="flex-1">
        <Suspense fallback={<BrowseGridSkeleton />}>
          <BrowseClient />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
