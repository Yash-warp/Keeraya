"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { CATEGORY_FILTERS, type ItemCategory } from "@/data/items";
import type { ItemCardDTO } from "@/lib/types";
import { ItemCard } from "./ItemCard";

interface AvailableNearYouProps {
  items: ItemCardDTO[];
  initialSavedIds?: string[];
  source: "supabase" | "fallback";
}

export function AvailableNearYou({
  items,
  initialSavedIds = [],
  source,
}: AvailableNearYouProps) {
  const [selectedCategory, setSelectedCategory] = useState<ItemCategory>("All");
  const savedSet = useMemo(() => new Set(initialSavedIds), [initialSavedIds]);

  const filteredItems = useMemo(() => {
    if (selectedCategory === "All") return items.slice(0, 8);
    return items
      .filter((item) => item.category === selectedCategory)
      .slice(0, 8);
  }, [items, selectedCategory]);

  return (
    <section
      id="near-you"
      aria-labelledby="available-near-you-heading"
      className="relative z-10 w-full scroll-mt-24 bg-[#111111] px-5 py-9 sm:px-8 md:py-14"
    >
      <div className="mx-auto max-w-[1440px]">
        {/* Section Header */}
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <h2
              id="available-near-you-heading"
              className="font-[family-name:var(--font-bricolage)] text-[30px] font-extrabold leading-[1.08] tracking-[-0.04em] text-white md:text-[44px]"
            >
              Right around you<span className="text-[#e81e1e]">.</span>
            </h2>
            <p className="mt-2 text-[14px] font-normal tracking-[-0.01em] text-white/60 sm:text-[15.5px]">
              Verified listings from neighbours within walking distance.
            </p>
          </div>

          {/* Filter Pills */}
          <div
            role="group"
            aria-label="Filter nearby items by category"
            className="flex items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:flex-wrap md:overflow-visible md:pb-0"
          >
            {CATEGORY_FILTERS.map((category) => {
              const isActive = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setSelectedCategory(category)}
                  className={`shrink-0 cursor-pointer rounded-full border px-4 py-1.5 text-[13px] font-medium tracking-[-0.01em] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e81e1e] ${
                    isActive
                      ? "border-[#e81e1e] bg-[#e81e1e] text-white"
                      : "border-white/15 bg-[#111111] text-white/75 hover:border-white/30 hover:bg-[#2A2A2A] hover:text-white"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Photo-First Cards: 4 per row on desktop, 2 on tablet, 1 on mobile */}
        {filteredItems.length > 0 ? (
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {filteredItems.map((item) => (
              <ItemCard
                key={item.id}
                item={item}
                initialLiked={savedSet.has(item.id)}
              />
            ))}
          </div>
        ) : (
          <div className="mt-8 flex flex-col items-center justify-center rounded-[24px] border border-white/10 bg-white/[0.03] px-6 py-14 text-center">
            <p className="text-[16px] font-medium text-white">
              {selectedCategory === "All"
                ? "No listings posted yet."
                : `No ${selectedCategory.toLowerCase()} listed nearby yet.`}
            </p>
            <p className="mt-1.5 text-[13.5px] text-white/55">
              Have one lying around? List it and earn when neighbours borrow it.
            </p>
            <Link
              href="/list"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#e81e1e] px-5 py-2.5 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#c81818]"
            >
              List your item
            </Link>
          </div>
        )}

        {/* Bottom CTA */}
        <div className="mt-8 flex flex-col items-center gap-3">
          <Link
            href={
              selectedCategory === "All"
                ? "/items"
                : `/items?category=${encodeURIComponent(selectedCategory)}`
            }
            className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/20 bg-[#111111] px-7 py-3 text-[14.5px] font-medium tracking-[-0.01em] text-white transition-colors duration-150 hover:bg-[#2A2A2A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <span>View all items</span>
            <svg
              aria-hidden="true"
              width="12"
              height="10"
              viewBox="0 0 12 10"
              fill="none"
              className="mt-[1px] text-[#e81e1e]"
            >
              <path
                d="M1.5 1.5L5 5L1.5 8.5M6.5 1.5L10 5L6.5 8.5"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Link>
          {source === "fallback" && (
            <p className="text-[11.5px] text-white/35">
              Showing preview catalog · Run{" "}
              <code className="font-mono text-white/50">
                supabase/migrations/0001_initial_schema.sql
              </code>{" "}
              to switch to live listings.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
