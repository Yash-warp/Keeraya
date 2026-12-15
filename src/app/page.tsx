import { AvailableNearYou } from "@/components/AvailableNearYou";
import { BrowseCategories } from "@/components/BrowseCategories";
import { Footer } from "@/components/Footer";
import { HeroBackground } from "@/components/HeroBackground";
import { HeroSection } from "@/components/HeroSection";
import { HowItWorks } from "@/components/HowItWorks";
import { ListYourItemBanner } from "@/components/ListYourItemBanner";
import { TrustAndSafety } from "@/components/TrustAndSafety";

export default function Home() {
  return (
    <main className="relative min-h-screen w-full overflow-x-clip bg-[#fafafa]">
      <HeroBackground />
      <HeroSection />
      <BrowseCategories />
      <AvailableNearYou />
      <HowItWorks />
      <TrustAndSafety />
      <ListYourItemBanner />
      <Footer />
    </main>
  );
}
