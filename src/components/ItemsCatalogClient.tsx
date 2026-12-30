"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CATEGORY_FILTERS, type ItemCategory } from "@/data/items";
import type { ItemCardDTO } from "@/lib/types";
import { ItemCard } from "./ItemCard";

interface ItemsCatalogClientProps {
  initialItems: ItemCardDTO[];
  initialSavedIds: string[];
  initialSource: "supabase" | "fallback";
}

const SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "distance", label: "Nearest first" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "rating", label: "Highest rated" },
];

export function ItemsCatalogClient({
  initialItems,
  initialSavedIds,
  initialSource,
}: ItemsCatalogClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [category, setCategory] = useState<string>(
    searchParams.get("category") ?? "All"
  );
  const [sort, setSort] = useState<string>(
    searchParams.get("sort") ?? "newest"
  );
  const [items, setItems] = useState<ItemCardDTO[]>(initialItems);
  const [source, setSource] = useState<"supabase" | "fallback">(initialSource);
  const [loading, setLoading] = useState(false);
  const savedSet = new Set(initialSavedIds);

  const runSearch = async (
    nextQuery: string,
    nextCategory: string,
    nextSort: string
  ) => {
    const params = new URLSearchParams();
    if (nextQuery.trim()) params.set("q", nextQuery.trim());
    if (nextCategory && nextCategory !== "All") params.set("category", nextCategory);
    if (nextSort && nextSort !== "newest") params.set("sort", nextSort);

    const qs = params.toString();
    router.replace(qs ? `/items?${qs}` : "/items", { scroll: false });

    setLoading(true);
    try {
      const res = await fetch(`/api/items${qs ? `?${qs}` : ""}`);
      if (res.ok) {
        const data = await res.json();
        setItems(data.items ?? []);
        setSource(data.source ?? "fallback");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1440px]">
      {/* Page Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-[family-name:var(--font-bricolage)] text-[34px] font-extrabold leading-[1.06] tracking-[-0.04em] text-[#141416] sm:text-[46px]">
            Browse nearby<span className="text-[#e81e1e]">.</span>
          </h1>
          <p className="mt-2 text-[14.5px] text-[#5c5d63] sm:text-[15.5px]">
            {loading
              ? "Searching listings…"
              : `${items.length} ${items.length === 1 ? "item" : "items"} available to borrow around you.`}
          </p>
        </div>

        <Link
          href="/list"
          className="inline-flex w-fit items-center gap-2 rounded-full bg-[#111111] px-6 py-2.5 text-[13.5px] font-medium text-white transition-colors hover:bg-[#2a2a2a]"
        >
          <span>+ List an item</span>
        </Link>
      </div>

      {/* Search + Sort Bar */}
      <div className="mt-7 flex flex-col gap-3 rounded-[20px] border border-black/10 bg-white p-4 sm:flex-row sm:items-center">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            runSearch(query, category, sort);
          }}
          className="flex flex-1 items-center gap-2 rounded-xl border border-black/10 bg-[#FAFAFA] px-3.5 py-2.5"
        >
          <svg
            aria-hidden="true"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            className="shrink-0 text-[#76787e]"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20L16 16" strokeLinecap="round" />
          </svg>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search cameras, drills, cycles, books, areas…"
            className="min-w-0 flex-1 bg-transparent text-[14px] text-[#141416] placeholder:text-[#8c8e95] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                runSearch("", category, sort);
              }}
              className="cursor-pointer text-[12px] font-medium text-[#76787e] hover:text-[#141416]"
            >
              Clear
            </button>
          )}
          <button
            type="submit"
            className="cursor-pointer rounded-lg bg-[#111111] px-3.5 py-1.5 text-[12.5px] font-medium text-white transition-colors hover:bg-[#2a2a2a]"
          >
            Search
          </button>
        </form>

        <div className="flex items-center gap-2 sm:w-auto">
          <label
            htmlFor="catalog-sort"
            className="shrink-0 text-[12.5px] font-medium text-[#5c5d63]"
          >
            Sort
          </label>
          <select
            id="catalog-sort"
            value={sort}
            onChange={(e) => {
              const nextSort = e.target.value;
              setSort(nextSort);
              runSearch(query, category, nextSort);
            }}
            className="h-10 flex-1 cursor-pointer rounded-xl border border-black/10 bg-[#FAFAFA] px-3 text-[13px] font-medium text-[#141416] focus:border-[#111111] focus:outline-none sm:flex-none"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Category Filter Chips */}
      <div
        role="group"
        aria-label="Filter items by category"
        className="mt-4 flex items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:flex-wrap"
      >
        {CATEGORY_FILTERS.map((cat: ItemCategory) => {
          const isActive = category.toLowerCase() === cat.toLowerCase();
          return (
            <button
              key={cat}
              type="button"
              aria-pressed={isActive}
              onClick={() => {
                setCategory(cat);
                runSearch(query, cat, sort);
              }}
              className={`shrink-0 cursor-pointer rounded-full border px-4 py-1.5 text-[13px] font-medium transition-colors ${
                isActive
                  ? "border-[#e81e1e] bg-[#e81e1e] text-white"
                  : "border-black/10 bg-white text-[#4b4c52] hover:border-black/25 hover:text-[#141416]"
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Results Grid */}
      {loading ? (
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="aspect-[4/5] animate-pulse rounded-[24px] bg-black/[0.06]"
            />
          ))}
        </div>
      ) : items.length > 0 ? (
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => (
            <ItemCard
              key={item.id}
              item={item}
              initialLiked={savedSet.has(item.id)}
            />
          ))}
        </div>
      ) : (
        <div className="mt-8 rounded-[24px] border border-black/10 bg-white px-6 py-16 text-center">
          <h2 className="font-[family-name:var(--font-bricolage)] text-[22px] font-bold text-[#141416]">
            No matching items found
          </h2>
          <p className="mt-2 text-[14px] text-[#5c5d63]">
            Try clearing your filters or search term, or list this item yourself.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setCategory("All");
                setSort("newest");
                runSearch("", "All", "newest");
              }}
              className="cursor-pointer rounded-full border border-black/15 bg-white px-5 py-2 text-[13.5px] font-medium text-[#141416] hover:bg-[#F3F3F5]"
            >
              Reset filters
            </button>
            <Link
              href="/list"
              className="rounded-full bg-[#e81e1e] px-5 py-2 text-[13.5px] font-semibold text-white hover:bg-[#c81818]"
            >
              List an item
            </Link>
          </div>
        </div>
      )}

      {source === "fallback" && (
        <p className="mt-8 text-center text-[12px] text-[#76787e]">
          Showing preview catalog until Supabase tables are created via{" "}
          <code className="font-mono text-[#141416]">
            supabase/migrations/0001_initial_schema.sql
          </code>
          .
        </p>
      )}
    </div>
  );
}
