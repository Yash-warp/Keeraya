import { Suspense } from "react";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { ListItemForm } from "@/components/ListItemForm";
import { Navbar } from "@/components/Navbar";
import { getCurrentUser } from "@/lib/auth";
import { fetchItemDetail } from "@/lib/data/items";

export const metadata: Metadata = {
  title: "List an item — Keeraya",
  description: "Share your unused gear and earn when neighbours borrow it.",
};

async function ListContent({
  searchParamsPromise,
}: {
  searchParamsPromise: Promise<{
    edit?: string;
    category?: string;
    rate?: string;
  }>;
}) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?next=/list");
  }

  const sp = await searchParamsPromise;
  let initialItem = null;

  if (sp.edit) {
    const detail = await fetchItemDetail(sp.edit);
    if (detail.item && detail.item.ownerId === user.id) {
      initialItem = detail.item;
    }
  }

  const parsedRate = sp.rate ? Number.parseInt(sp.rate, 10) : undefined;

  return (
    <ListItemForm
      initialItem={initialItem}
      defaultCategory={sp.category}
      defaultRate={
        parsedRate && Number.isFinite(parsedRate) && parsedRate >= 10
          ? parsedRate
          : undefined
      }
      defaultNeighborhood={user.neighborhood}
      ownerFirstName={user.firstName}
    />
  );
}

export default function ListPage({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string; category?: string; rate?: string }>;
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
            <div className="mx-auto max-w-[1240px]">
              <div className="h-[520px] animate-pulse rounded-[24px] bg-black/[0.06]" />
            </div>
          }
        >
          <ListContent searchParamsPromise={searchParams} />
        </Suspense>
      </section>
      <Footer />
    </main>
  );
}
