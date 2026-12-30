import React from "react";
import Link from "next/link";
import { mapCategoryChipToFilter } from "@/lib/validation";

interface CategoryCard {
  name: string;
  filterKey: string;
  defaultPrice: number;
  image: string;
  alt: string;
  tiltClass: string;
  cardToneClass: string;
}

const CATEGORIES: CategoryCard[] = [
  {
    name: "Cameras",
    filterKey: mapCategoryChipToFilter("Cameras"),
    defaultPrice: 299,
    image: "/images/categories/camera.png",
    alt: "Mirrorless camera cut-out",
    tiltClass: "-rotate-[6deg]",
    cardToneClass:
      "bg-[#FFEFE6] border-[#F6D7C9] hover:bg-[#FFE2D2] hover:border-[#EFC3AE]",
  },
  {
    name: "Drills & Tools",
    filterKey: mapCategoryChipToFilter("Drills & Tools"),
    defaultPrice: 99,
    image: "/images/categories/drill.png",
    alt: "Cordless power drill cut-out",
    tiltClass: "rotate-[5deg]",
    cardToneClass:
      "bg-[#E8F8F0] border-[#C9EBDA] hover:bg-[#D7F2E4] hover:border-[#B2DFC8]",
  },
  {
    name: "Cycles",
    filterKey: mapCategoryChipToFilter("Cycles"),
    defaultPrice: 79,
    image: "/images/categories/cycle.png",
    alt: "Minimalist road bicycle cut-out",
    tiltClass: "-rotate-[5deg]",
    cardToneClass:
      "bg-[#EAF4FF] border-[#CAE0FA] hover:bg-[#D8EBFF] hover:border-[#B2D1F6]",
  },
  {
    name: "Gaming",
    filterKey: mapCategoryChipToFilter("Gaming"),
    defaultPrice: 199,
    image: "/images/categories/gaming.png",
    alt: "Wireless gaming controller cut-out",
    tiltClass: "rotate-[6deg]",
    cardToneClass:
      "bg-[#F2EEFF] border-[#DDD3FA] hover:bg-[#E5DDFF] hover:border-[#CABCF6]",
  },
  {
    name: "Books",
    filterKey: mapCategoryChipToFilter("Books"),
    defaultPrice: 29,
    image: "/images/categories/books.png",
    alt: "Stack of hardcover books cut-out",
    tiltClass: "-rotate-[5deg]",
    cardToneClass:
      "bg-[#FFF8DE] border-[#F2E2B0] hover:bg-[#FFF0C2] hover:border-[#E8D28E]",
  },
  {
    name: "Lab Gear",
    filterKey: mapCategoryChipToFilter("Lab Gear"),
    defaultPrice: 49,
    image: "/images/categories/lab-gear.png",
    alt: "Folded slate lab coat, safety goggles, and flask cut-out",
    tiltClass: "rotate-[5deg]",
    cardToneClass:
      "bg-[#FFEDF1] border-[#F6CDD6] hover:bg-[#FFDDE5] hover:border-[#EDB6C3]",
  },
  {
    name: "Speakers",
    filterKey: mapCategoryChipToFilter("Speakers"),
    defaultPrice: 149,
    image: "/images/categories/speaker.png",
    alt: "Portable wireless Bluetooth speaker cut-out",
    tiltClass: "-rotate-[5deg]",
    cardToneClass:
      "bg-[#E6F7F7] border-[#C5E9E9] hover:bg-[#D4F1F1] hover:border-[#AADEDE]",
  },
  {
    name: "Camping Gear",
    filterKey: mapCategoryChipToFilter("Camping Gear"),
    defaultPrice: 199,
    image: "/images/categories/camping.png",
    alt: "Minimalist 2-person camping dome tent cut-out",
    tiltClass: "rotate-[5deg]",
    cardToneClass:
      "bg-[#EEF5EA] border-[#D3E4CB] hover:bg-[#DFECD8] hover:border-[#BDD5B2]",
  },
];

export function BrowseCategories({
  startingPrices,
}: {
  startingPrices?: Record<string, number>;
}) {
  return (
    <section
      aria-labelledby="browse-category-heading"
      className="relative z-10 w-full bg-transparent px-5 py-9 sm:px-8 md:py-14"
    >
      <div className="relative z-10 mx-auto max-w-[1440px]">
        <h2
          id="browse-category-heading"
          className="text-center font-[family-name:var(--font-bricolage)] text-[30px] font-extrabold leading-[1.08] tracking-[-0.04em] text-[#141416] md:text-[44px]"
        >
          Pick your{" "}
          <span className="relative inline-block">
            thing
            <svg
              aria-hidden="true"
              viewBox="0 0 120 14"
              preserveAspectRatio="none"
              fill="none"
              className="pointer-events-none absolute -bottom-[0.06em] left-0 h-[0.22em] w-full text-[#e81e1e]"
            >
              <path
                d="M2 10.5C34 4.2 78 3.2 118 8.6"
                stroke="currentColor"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <span className="text-[#e81e1e]">.</span>
        </h2>

        <div className="relative mt-1">
          {/* Faint dotted pattern behind the cards only, fading out smoothly at the sides */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-8 top-4 -bottom-4 -z-10"
            style={{
              backgroundImage:
                "radial-gradient(rgba(20, 20, 22, 0.09) 1px, transparent 1px)",
              backgroundSize: "16px 16px",
              maskImage:
                "radial-gradient(ellipse 78% 74% at 50% 54%, black 34%, transparent 100%)",
              WebkitMaskImage:
                "radial-gradient(ellipse 78% 74% at 50% 54%, black 34%, transparent 100%)",
            }}
          />

          <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto px-1 pt-7 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:grid lg:grid-cols-8 lg:gap-4 lg:overflow-visible lg:px-0 lg:pt-7 lg:pb-0">
            {CATEGORIES.map((category) => {
              const price =
                startingPrices?.[category.filterKey] ?? category.defaultPrice;
              return (
                <Link
                  key={category.name}
                  href={`/items?category=${encodeURIComponent(category.filterKey)}`}
                  className={`group relative flex h-[156px] w-[148px] shrink-0 snap-start cursor-pointer flex-col justify-between overflow-visible rounded-[18px] border px-3 pt-0 pb-3.5 text-left shadow-[0_8px_22px_rgba(15,23,42,0.04)] transition-colors duration-200 sm:w-[162px] lg:w-auto ${category.cardToneClass}`}
                >
                  {/* Slightly enlarged, tilted cut-out photo overflowing the top edge */}
                  <div className="-mt-7 flex h-[104px] w-full items-center justify-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={category.image}
                      alt={category.alt}
                      draggable={false}
                      className={`max-h-[104px] w-auto select-none object-contain drop-shadow-[0_12px_16px_rgba(15,23,42,0.14)] transition-transform duration-300 ease-out group-hover:-translate-y-2 group-hover:rotate-0 ${category.tiltClass}`}
                    />
                  </div>

                  {/* Bottom: Name + price on left, small red arrow appears on hover */}
                  <div className="flex w-full items-end justify-between gap-1">
                    <div className="min-w-0">
                      <span className="block truncate text-[12.5px] font-medium tracking-[-0.015em] text-[#141416] xl:text-[13.5px]">
                        {category.name}
                      </span>
                      <span className="mt-0.5 block text-[10.5px] font-normal tracking-[-0.005em] text-[#62646b] xl:text-[11px]">
                        from ₹{price}/day
                      </span>
                    </div>

                    <span
                      aria-hidden="true"
                      className="mb-0.5 shrink-0 text-[#e81e1e] opacity-0 -translate-x-1 transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100"
                    >
                      <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M5 12h14" />
                        <path d="m13 6 6 6-6 6" />
                      </svg>
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
