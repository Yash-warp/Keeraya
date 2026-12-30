import { Suspense } from "react";
import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { ItemsCatalogClient } from "@/components/ItemsCatalogClient";
import { Navbar } from "@/components/Navbar";
import { getCurrentUser, getSavedItemIds } from "@/lib/auth";
import { fetchItems } from "@/lib/data/items";

export const metadata: Metadata = {
  title: "Browse items — Keeraya",
  description: "Search and filter verified items available to borrow nearby.",
};

async function CatalogContent({
  searchParamsPromise,
}: {
  searchParamsPromise: Promise<{ q?: string; category?: string; sort?: string }>;
}) {
  const sp = await searchParamsPromise;
  const [{ items, source }, user] = await Promise.all([
    fetchItems({
      q: sp.q,
      category: sp.category,
      sort: sp.sort,
    }),
    getCurrentUser(),
  ]);
  const savedIds = user ? await getSavedItemIds(user.id) : [];

  return (
    <ItemsCatalogClient
      initialItems={items}
      initialSavedIds={savedIds}
      initialSource={source}
    />
  );
}

export default function ItemsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; sort?: string }>;
}) {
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
            <div className="mx-auto max-w-[1440px]">
              <div className="h-12 w-72 animate-pulse rounded-xl bg-black/[0.06]" />
              <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {Array.from({ length: 8 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="aspect-[4/5] animate-pulse rounded-[24px] bg-black/[0.06]"
                  />
                ))}
              </div>
            </div>
          }
        >
          <CatalogContent searchParamsPromise={searchParams} />
        </Suspense>
      </section>
      <Footer />
    </main>
  );
}
