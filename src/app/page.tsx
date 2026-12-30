import { Suspense } from "react";
import { AvailableNearYou } from "@/components/AvailableNearYou";
import { BrowseCategories } from "@/components/BrowseCategories";
import { Footer } from "@/components/Footer";
import { HeroBackground } from "@/components/HeroBackground";
import { HeroSection } from "@/components/HeroSection";
import { HomeEntryGate } from "@/components/HomeEntryGate";
import { HowItWorks } from "@/components/HowItWorks";
import { ListYourItemBanner } from "@/components/ListYourItemBanner";
import { TrustAndSafety } from "@/components/TrustAndSafety";
import { getCurrentUser, getSavedItemIds } from "@/lib/auth";
import { fetchCategoryStartingPrices, fetchItems } from "@/lib/data/items";

async function CategoriesSection() {
  const startingPrices = await fetchCategoryStartingPrices();
  return <BrowseCategories startingPrices={startingPrices} />;
}

async function NearbyItemsSection() {
  const [{ items, source }, user] = await Promise.all([
    fetchItems({ limit: 24 }),
    getCurrentUser(),
  ]);
  const savedIds = user ? await getSavedItemIds(user.id) : [];

  return (
    <AvailableNearYou
      items={items}
      initialSavedIds={savedIds}
      source={source}
    />
  );
}

function NearbySkeleton() {
  return (
    <section
      id="near-you"
      className="relative z-10 w-full scroll-mt-24 bg-[#111111] px-5 py-9 sm:px-8 md:py-14"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="h-10 w-64 animate-pulse rounded-xl bg-white/10" />
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="aspect-[4/5] w-full animate-pulse rounded-[24px] bg-white/[0.06]"
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <main className="relative min-h-screen w-full overflow-x-clip bg-[#fafafa]">
      <script
        dangerouslySetInnerHTML={{ __html: HOME_ENTRY_PREPAINT_SCRIPT }}
      />
      <Suspense fallback={null}>
        <HomeEntryGate />
      </Suspense>
      <HeroBackground />
      <HeroSection />
      <Suspense fallback={<BrowseCategories />}>
        <CategoriesSection />
      </Suspense>
      <Suspense fallback={<NearbySkeleton />}>
        <NearbyItemsSection />
      </Suspense>
      <HowItWorks />
      <TrustAndSafety />
      <ListYourItemBanner />
      <Footer />
    </main>
  );
}
