import React, { Suspense } from "react";
import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { MyItemsClient } from "@/components/MyItemsClient";

export const metadata: Metadata = {
  title: "My items — Keeraya",
  description: "Manage your active, paused, and draft item listings on Keeraya.",
};

export default function MyItemsPage() {
  return (
    <div className="flex min-h-screen w-full flex-col bg-[#FAFAFA] text-[#141416]">
      <main
        className="flex-1"
        style={{
          backgroundColor: "#FAFAFA",
          backgroundImage:
            "linear-gradient(to right, rgba(0, 0, 0, 0.032) 1px, transparent 1px), linear-gradient(to bottom, rgba(0, 0, 0, 0.032) 1px, transparent 1px)",
          backgroundSize: "68px 68px",
          backgroundPosition: "center top",
        }}
      >
        <Suspense
          fallback={
            <div className="mx-auto w-full max-w-[1440px] px-8 pt-28 pb-12 md:pt-32 md:pb-14">
              <div className="h-11 w-48 animate-pulse rounded-lg bg-[#ececef] motion-reduce:animate-none" />
              <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="h-24 animate-pulse rounded-[16px] bg-white motion-reduce:animate-none" />
                <div className="h-24 animate-pulse rounded-[16px] bg-white motion-reduce:animate-none" />
                <div className="h-24 animate-pulse rounded-[16px] bg-white motion-reduce:animate-none" />
              </div>
            </div>
          }
        >
          <MyItemsClient />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
