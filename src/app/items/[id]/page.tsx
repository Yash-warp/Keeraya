import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Footer } from "@/components/Footer";
import { ItemDetailClient } from "@/components/ItemDetailClient";
import { Navbar } from "@/components/Navbar";
import { getCurrentUser, getSavedItemIds } from "@/lib/auth";
import { fetchItemDetail } from "@/lib/data/items";

async function ItemDetailContent({
  paramsPromise,
}: {
  paramsPromise: Promise<{ id: string }>;
}) {
  const { id } = await paramsPromise;
  const [detail, user] = await Promise.all([
    fetchItemDetail(id),
    getCurrentUser(),
  ]);

  if (!detail.item) {
    notFound();
  }

  const savedIds = user ? await getSavedItemIds(user.id) : [];

  return (
    <ItemDetailClient
      item={detail.item}
      reviews={detail.reviews}
      source={detail.source}
      currentUserId={user?.id ?? null}
      initialLiked={savedIds.includes(detail.item.id)}
    />
  );
}

export default function ItemDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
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
            <div className="mx-auto max-w-[1280px] space-y-6">
              <div className="h-5 w-32 animate-pulse rounded bg-black/[0.06]" />
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                <div className="aspect-[16/11] animate-pulse rounded-[24px] bg-black/[0.06] lg:col-span-7" />
                <div className="h-96 animate-pulse rounded-[24px] bg-black/[0.06] lg:col-span-5" />
              </div>
            </div>
          }
        >
          <ItemDetailContent paramsPromise={params} />
        </Suspense>
      </section>
      <Footer />
    </main>
  );
}
