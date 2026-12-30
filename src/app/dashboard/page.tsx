import { Suspense } from "react";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { DashboardClient } from "@/components/DashboardClient";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Dashboard — Keeraya",
  description: "Manage your borrow requests, listings, saved items, and profile.",
};

async function DashboardContent() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?next=/dashboard");
  }
  return <DashboardClient initialUser={user} />;
}

export default function DashboardPage() {
  return (
    <main
      className="min-h-screen w-full"
      style={{
        backgroundColor: "#FAFAFA",
        backgroundImage:
          "linear-gradient(to right, rgba(0, 0, 0, 0.032) 1px, transparent 1px), linear-gradient(to bottom, rgba(0, 0, 0, 0.032) 1px, transparent 1px)",
        backgroundSize: "68px 68px",
      }}
    >
      <Navbar solid />
      <section className="px-5 pt-28 pb-16 sm:px-8 md:pt-32">
        <Suspense
          fallback={
            <div className="mx-auto max-w-[1280px] space-y-6">
              <div className="h-12 w-56 animate-pulse rounded-xl bg-black/[0.06]" />
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                {Array.from({ length: 4 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="h-24 animate-pulse rounded-[20px] bg-black/[0.06]"
                  />
                ))}
              </div>
            </div>
          }
        >
          <DashboardContent />
        </Suspense>
      </section>
      <Footer />
    </main>
  );
}
