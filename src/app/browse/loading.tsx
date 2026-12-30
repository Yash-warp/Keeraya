import { BrowseGridSkeleton } from "@/components/BrowseClient";
import { Footer } from "@/components/Footer";

export default function BrowseLoading() {
  return (
    <div className="flex min-h-screen w-full flex-col bg-[#FAFAFA] text-[#141416]">
      <main className="flex-1">
        <BrowseGridSkeleton />
      </main>
      <Footer />
    </div>
  );
}
