"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  BROWSE_ITEMS,
  CATEGORY_LABEL_BY_SLUG,
  DISTANCE_OPTIONS,
  SORT_OPTIONS,
  filterAndSortItems,
  normalizeCategorySlug,
  type BrowseCategorySlug,
  type BrowseFilters,
  type BrowseSortOption,
  type ItemCondition,
} from "@/data/items";
import { BrowseCard, BrowseCardSkeleton } from "./BrowseCard";
import { BrowseFiltersPanel, MAX_PRICE_CAP } from "./BrowseFiltersPanel";
import { DateRangePicker } from "./DateRangePicker";
import { buildLoginHref, saveLastBrowseUrl, useAuth } from "@/lib/auth";

const PAGE_SIZE = 12;
const STORAGE_KEY = "keeraya:browse-state";

const CONDITION_TO_PARAM: Record<ItemCondition, string> = {
  "Like new": "like-new",
  Good: "good",
  Fair: "fair",
};

const PARAM_TO_CONDITION: Record<string, ItemCondition> = {
  "like-new": "Like new",
  "like new": "Like new",
  good: "Good",
  fair: "Fair",
};

function parseFiltersFromSearchParams(
  params: URLSearchParams
): BrowseFilters {
  const q = params.get("q")?.trim() || undefined;

  const rawCategories = params.getAll("category").flatMap((c) => c.split(","));
  const categories = Array.from(
    new Set(
      rawCategories
        .map(normalizeCategorySlug)
        .filter((s): s is BrowseCategorySlug => s !== null)
    )
  );

  const minRaw = params.get("min");
  const maxRaw = params.get("max");
  const minParsed = minRaw !== null ? Number(minRaw) : undefined;
  const maxParsed = maxRaw !== null ? Number(maxRaw) : undefined;
  const minPrice =
    minParsed !== undefined && !Number.isNaN(minParsed) && minParsed > 0
      ? Math.min(minParsed, MAX_PRICE_CAP)
      : undefined;
  const maxPrice =
    maxParsed !== undefined &&
    !Number.isNaN(maxParsed) &&
    maxParsed < MAX_PRICE_CAP
      ? Math.max(0, maxParsed)
      : undefined;

  const distRaw = params.get("distance");
  const distParsed = distRaw ? Number(distRaw) : undefined;
  const maxDistance =
    distParsed !== undefined &&
    DISTANCE_OPTIONS.includes(distParsed as (typeof DISTANCE_OPTIONS)[number])
      ? distParsed
      : undefined;

  const ratingRaw = params.get("rating");
  const minRating = ratingRaw === "4" ? 4 : undefined;

  const rawConditions = params
    .getAll("condition")
    .flatMap((c) => c.split(","));
  const conditions = Array.from(
    new Set(
      rawConditions
        .map((c) => PARAM_TO_CONDITION[c.trim().toLowerCase()])
        .filter((c): c is ItemCondition => Boolean(c))
    )
  );

  const todayRaw = params.get("today");
  const availableToday = todayRaw === "1" || todayRaw === "true" || undefined;

  const dateFrom = params.get("from")?.trim() || undefined;
  const dateTo = params.get("to")?.trim() || undefined;

  const nearRaw = params.get("near");
  const near = nearRaw === "1" || nearRaw === "true" || undefined;

  const sortRaw = params.get("sort") as BrowseSortOption | null;
  const validSort = SORT_OPTIONS.some((o) => o.value === sortRaw)
    ? (sortRaw as BrowseSortOption)
    : undefined;

  return {
    q,
    categories: categories.length > 0 ? categories : undefined,
    minPrice,
    maxPrice,
    maxDistance,
    minRating,
    conditions: conditions.length > 0 ? conditions : undefined,
    availableToday,
    dateFrom,
    dateTo,
    near,
    sort: validSort,
  };
}

function buildSearchParamsString(filters: BrowseFilters): string {
  const params = new URLSearchParams();

  if (filters.q?.trim()) params.set("q", filters.q.trim());
  if (filters.categories && filters.categories.length > 0) {
    params.set("category", filters.categories.join(","));
  }
  if (filters.minPrice !== undefined && filters.minPrice > 0) {
    params.set("min", String(filters.minPrice));
  }
  if (filters.maxPrice !== undefined && filters.maxPrice < MAX_PRICE_CAP) {
    params.set("max", String(filters.maxPrice));
  }
  if (filters.maxDistance !== undefined) {
    params.set("distance", String(filters.maxDistance));
  }
  if (filters.minRating !== undefined) {
    params.set("rating", String(filters.minRating));
  }
  if (filters.conditions && filters.conditions.length > 0) {
    params.set(
      "condition",
      filters.conditions.map((c) => CONDITION_TO_PARAM[c]).join(",")
    );
  }
  if (filters.availableToday) {
    params.set("today", "true");
  }
  if (filters.dateFrom) {
    params.set("from", filters.dateFrom);
  }
  if (filters.dateTo) {
    params.set("to", filters.dateTo);
  }
  if (filters.near) {
    params.set("near", "true");
  }
  if (filters.sort) {
    params.set("sort", filters.sort);
  }

  return params.toString();
}

function formatShortChipDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  return `${d} ${months[m - 1]}`;
}

export function BrowseGridSkeleton() {
  return (
    <div className="mx-auto w-full max-w-[1440px] px-8 pt-28 pb-9 md:pt-32 md:pb-14">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="h-11 w-64 animate-pulse rounded-lg bg-[#ececef] motion-reduce:animate-none" />
          <div className="mt-3 h-4 w-44 animate-pulse rounded bg-[#f1f1f4] motion-reduce:animate-none" />
        </div>
        <div className="flex gap-2.5">
          <div className="h-12 w-36 animate-pulse rounded-[14px] bg-[#ececef] motion-reduce:animate-none" />
          <div className="h-12 w-40 animate-pulse rounded-[14px] bg-[#ececef] motion-reduce:animate-none" />
        </div>
      </div>

      <div className="mt-8 flex gap-8">
        <div className="hidden h-[560px] w-[280px] shrink-0 animate-pulse rounded-[20px] border border-black/10 bg-white lg:block motion-reduce:animate-none" />
        <div className="grid flex-1 grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 12 }).map((_, idx) => (
            <BrowseCardSkeleton key={idx} />
          ))}
        </div>
      </div>
    </div>
  );
}

export function BrowseClient() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { isLoggedIn } = useAuth();
  const searchString = searchParams.toString();

  const filters = useMemo(
    () => parseFiltersFromSearchParams(new URLSearchParams(searchString)),
    [searchString]
  );

  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [loadingMore, setLoadingMore] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [draftFilters, setDraftFilters] = useState<BrowseFilters>(filters);

  const visibleCountRef = useRef(visibleCount);
  useEffect(() => {
    visibleCountRef.current = visibleCount;
  }, [visibleCount]);

  // Restore saved pagination count & scroll position when returning from an item page
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw) as {
        search?: string;
        visibleCount?: number;
        scrollY?: number;
      };
      if (saved.search === searchString) {
        if (
          typeof saved.visibleCount === "number" &&
          saved.visibleCount > PAGE_SIZE
        ) {
          requestAnimationFrame(() => setVisibleCount(saved.visibleCount!));
        }
        if (typeof saved.scrollY === "number" && saved.scrollY > 0) {
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              window.scrollTo({ top: saved.scrollY!, behavior: "instant" });
            });
          });
        }
      }
    } catch {
      // Ignore storage access errors
    }
  }, [searchString]);

  useEffect(() => {
    saveLastBrowseUrl(searchString ? `/browse?${searchString}` : "/browse");
  }, [searchString]);

  const saveBrowseState = useCallback(() => {
    saveLastBrowseUrl(searchString ? `/browse?${searchString}` : "/browse");
    try {
      sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          search: searchString,
          visibleCount: visibleCountRef.current,
          scrollY: window.scrollY,
        })
      );
    } catch {
      // Ignore storage access errors
    }
  }, [searchString]);

  // Track latest scroll position silently for instant back restoration
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;
    const onScroll = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(saveBrowseState, 120);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (timer) clearTimeout(timer);
    };
  }, [saveBrowseState]);

  const applyFiltersToUrl = useCallback(
    (nextFilters: BrowseFilters) => {
      setVisibleCount(PAGE_SIZE);
      const nextQuery = buildSearchParamsString(nextFilters);
      const target = nextQuery ? `${pathname}?${nextQuery}` : pathname;
      router.replace(target, { scroll: false });
    },
    [pathname, router]
  );

  // Lock body scroll & handle Escape when mobile bottom sheet is open
  useEffect(() => {
    if (!mobileFiltersOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileFiltersOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileFiltersOpen]);

  // Faceted counts per category (evaluated against all non-category active filters)
  const categoryCounts = useMemo(() => {
    const baseWithoutCategories = filterAndSortItems(BROWSE_ITEMS, {
      ...filters,
      categories: undefined,
    });
    const counts: Record<BrowseCategorySlug, number> = {
      cameras: 0,
      tools: 0,
      cycles: 0,
      gaming: 0,
      books: 0,
      "lab-gear": 0,
      speakers: 0,
      camping: 0,
    };
    for (const item of baseWithoutCategories) {
      counts[item.category] += 1;
    }
    return counts;
  }, [filters]);

  // Filtered and sorted results via the single swappable query function
  const filteredItems = useMemo(
    () => filterAndSortItems(BROWSE_ITEMS, filters),
    [filters]
  );

  const visibleItems = useMemo(
    () => filteredItems.slice(0, visibleCount),
    [filteredItems, visibleCount]
  );

  const hasMore = visibleItems.length < filteredItems.length;

  const handleLoadMore = () => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setVisibleCount((prev) => prev + PAGE_SIZE);
      return;
    }
    setLoadingMore(true);
    setTimeout(() => {
      setVisibleCount((prev) => prev + PAGE_SIZE);
      setLoadingMore(false);
    }, 180);
  };

  const toggleCategory = (
    current: BrowseFilters,
    slug: BrowseCategorySlug
  ): BrowseFilters => {
    const list = current.categories ?? [];
    const next = list.includes(slug)
      ? list.filter((c) => c !== slug)
      : [...list, slug];
    return {
      ...current,
      categories: next.length > 0 ? next : undefined,
    };
  };

  const toggleCondition = (
    current: BrowseFilters,
    condition: ItemCondition
  ): BrowseFilters => {
    const list = current.conditions ?? [];
    const next = list.includes(condition)
      ? list.filter((c) => c !== condition)
      : [...list, condition];
    return {
      ...current,
      conditions: next.length > 0 ? next : undefined,
    };
  };

  const clearAllFilters = () => {
    setDraftFilters({});
    setMobileFiltersOpen(false);
    applyFiltersToUrl({});
  };

  // Build removable red-outlined chips for every active filter
  const activeChips: { key: string; label: string; onRemove: () => void }[] =
    [];

  if (filters.q) {
    activeChips.push({
      key: "q",
      label: `Search: "${filters.q}"`,
      onRemove: () => {
        applyFiltersToUrl({ ...filters, q: undefined });
      },
    });
  }

  for (const slug of filters.categories ?? []) {
    activeChips.push({
      key: `cat-${slug}`,
      label: CATEGORY_LABEL_BY_SLUG[slug],
      onRemove: () => applyFiltersToUrl(toggleCategory(filters, slug)),
    });
  }

  if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
    const min = filters.minPrice ?? 0;
    const max = filters.maxPrice ?? MAX_PRICE_CAP;
    activeChips.push({
      key: "price",
      label: `₹${min}–₹${max}/day`,
      onRemove: () =>
        applyFiltersToUrl({
          ...filters,
          minPrice: undefined,
          maxPrice: undefined,
        }),
    });
  }

  if (filters.near) {
    activeChips.push({
      key: "near",
      label: "Near me",
      onRemove: () => applyFiltersToUrl({ ...filters, near: undefined }),
    });
  }

  if (filters.maxDistance !== undefined) {
    activeChips.push({
      key: "distance",
      label: `Within ${filters.maxDistance} km`,
      onRemove: () => applyFiltersToUrl({ ...filters, maxDistance: undefined }),
    });
  }

  if (filters.minRating !== undefined) {
    activeChips.push({
      key: "rating",
      label: `${filters.minRating}+ stars`,
      onRemove: () => applyFiltersToUrl({ ...filters, minRating: undefined }),
    });
  }

  for (const cond of filters.conditions ?? []) {
    activeChips.push({
      key: `cond-${cond}`,
      label: cond,
      onRemove: () => applyFiltersToUrl(toggleCondition(filters, cond)),
    });
  }

  if (filters.availableToday) {
    activeChips.push({
      key: "today",
      label: "Available today",
      onRemove: () =>
        applyFiltersToUrl({ ...filters, availableToday: undefined }),
    });
  }

  if (filters.dateFrom) {
    const rangeLabel =
      filters.dateTo && filters.dateTo !== filters.dateFrom
        ? `${formatShortChipDate(filters.dateFrom)} – ${formatShortChipDate(filters.dateTo)}`
        : formatShortChipDate(filters.dateFrom);
    activeChips.push({
      key: "dates",
      label: rangeLabel,
      onRemove: () =>
        applyFiltersToUrl({
          ...filters,
          dateFrom: undefined,
          dateTo: undefined,
        }),
    });
  }

  const activeFilterCount =
    (filters.categories?.length ?? 0) +
    (filters.minPrice !== undefined || filters.maxPrice !== undefined ? 1 : 0) +
    (filters.maxDistance !== undefined ? 1 : 0) +
    (filters.minRating !== undefined ? 1 : 0) +
    (filters.conditions?.length ?? 0) +
    (filters.availableToday ? 1 : 0);

  return (
    <section className="mx-auto w-full max-w-[1440px] px-8 pt-28 pb-9 md:pt-32 md:pb-14">
      {/* Header & Controls Row (Search, List it & Near me moved to shared Navbar) */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-[family-name:var(--font-bricolage)] text-[34px] font-extrabold leading-[1.08] tracking-[-0.04em] text-[#141416] md:text-[44px]">
            Find your thing<span className="text-[#e81e1e]">.</span>
          </h1>
          <p className="mt-2 text-[14.5px] font-normal tracking-[-0.01em] text-[#5c5d63] sm:text-[15.5px]">
            {filteredItems.length}{" "}
            {filteredItems.length === 1 ? "item" : "items"} near Pune
          </p>
        </div>

        {/* Date Picker, Mobile Filters & Sort Dropdown */}
        <div className="flex flex-wrap items-center gap-2.5 sm:flex-nowrap">
          <DateRangePicker
            dateFrom={filters.dateFrom}
            dateTo={filters.dateTo}
            onChange={(from, to) =>
              applyFiltersToUrl({ ...filters, dateFrom: from, dateTo: to })
            }
          />

          {/* Mobile Filters Button */}
          <button
            type="button"
            onClick={() => {
              setDraftFilters(filters);
              setMobileFiltersOpen(true);
            }}
            className="flex h-12 cursor-pointer items-center gap-2 whitespace-nowrap rounded-[14px] border border-black/15 bg-white px-4 text-[13.5px] font-medium text-[#141416] transition-colors duration-150 hover:border-black/30 hover:bg-[#f4f4f5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111] lg:hidden"
          >
            <svg
              aria-hidden="true"
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="4" y1="6" x2="20" y2="6" />
              <line x1="7" y1="12" x2="17" y2="12" />
              <line x1="10" y1="18" x2="14" y2="18" />
            </svg>
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#e81e1e] px-1.5 text-[11px] font-semibold text-white">
                {activeFilterCount}
              </span>
            )}
          </button>

          {/* Sort Dropdown */}
          <div className="relative ml-auto sm:ml-0">
            <label htmlFor="browse-sort" className="sr-only">
              Sort results
            </label>
            <select
              id="browse-sort"
              value={filters.sort ?? "nearest"}
              onChange={(e) =>
                applyFiltersToUrl({
                  ...filters,
                  sort: e.target.value as BrowseSortOption,
                })
              }
              className="h-12 cursor-pointer appearance-none rounded-[14px] border border-black/15 bg-white pr-9 pl-3.5 text-[13.5px] font-medium text-[#141416] transition-colors hover:border-black/30 focus:border-[#111111] focus:outline-none focus-visible:outline-2 focus-visible:outline-[#111111]"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[#5c5d63]"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </span>
          </div>
        </div>
      </div>

      {/* Main Content: Sticky 280px Sidebar + Results */}
      <div className="mt-8 flex items-start gap-8">
        {/* Desktop Sticky Left Sidebar (280px) */}
        <aside
          aria-label="Filter listings"
          className="hidden w-[280px] shrink-0 lg:block"
        >
          <div className="sticky top-24 rounded-[20px] border border-black/10 bg-white p-5">
            <BrowseFiltersPanel
              filters={filters}
              categoryCounts={categoryCounts}
              idPrefix="desktop"
              onToggleCategory={(slug) =>
                applyFiltersToUrl(toggleCategory(filters, slug))
              }
              onPriceChange={(min, max) =>
                applyFiltersToUrl({
                  ...filters,
                  minPrice: min > 0 ? min : undefined,
                  maxPrice: max < MAX_PRICE_CAP ? max : undefined,
                })
              }
              onDistanceChange={(distance) =>
                applyFiltersToUrl({ ...filters, maxDistance: distance })
              }
              onMinRatingChange={(minRating) =>
                applyFiltersToUrl({ ...filters, minRating })
              }
              onToggleCondition={(condition) =>
                applyFiltersToUrl(toggleCondition(filters, condition))
              }
              onAvailableTodayChange={(value) =>
                applyFiltersToUrl({
                  ...filters,
                  availableToday: value || undefined,
                })
              }
              onClearAll={clearAllFilters}
            />
          </div>
        </aside>

        {/* Results Area */}
        <div className="min-w-0 flex-1">
          {/* Removable Active Filter Chips */}
          {activeChips.length > 0 && (
            <div
              aria-label="Active filters"
              className="mb-5 flex flex-wrap items-center gap-2"
            >
              {activeChips.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  onClick={chip.onRemove}
                  aria-label={`Remove ${chip.label} filter`}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#e81e1e] bg-white px-3 py-1 text-[12.5px] font-medium text-[#141416] transition-colors duration-150 hover:bg-[#e81e1e]/8 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
                >
                  <span>{chip.label}</span>
                  <svg
                    aria-hidden="true"
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    className="text-[#e81e1e]"
                  >
                    <path d="M18 6 6 18M6 6l12 12" />
                  </svg>
                </button>
              ))}
            </div>
          )}

          {/* Results Grid or Empty State */}
          {filteredItems.length === 0 ? (
            <div className="rounded-[20px] border border-black/10 bg-white px-6 py-16 text-center">
              <h2 className="font-[family-name:var(--font-bricolage)] text-[24px] font-extrabold tracking-[-0.03em] text-[#141416] sm:text-[28px]">
                Nothing matches that<span className="text-[#e81e1e]">.</span>
              </h2>
              <p className="mt-2 text-[14px] text-[#5c5d63]">
                Try removing a filter or broadening your search nearby.
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="cursor-pointer rounded-[14px] bg-[#111111] px-6 py-2.5 text-[14px] font-medium text-white transition-colors duration-150 hover:bg-[#2a2a2a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
                >
                  Clear filters
                </button>
                <Link
                  href={isLoggedIn ? "/list" : buildLoginHref("/list")}
                  className="rounded-[14px] border border-black/15 bg-white px-6 py-2.5 text-[14px] font-medium text-[#141416] transition-colors duration-150 hover:border-black/30 hover:bg-[#f4f4f5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
                >
                  Be the first to list it
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-4">
                {visibleItems.map((item) => (
                  <BrowseCard
                    key={item.id}
                    item={item}
                    onItemNavigate={saveBrowseState}
                  />
                ))}
                {loadingMore &&
                  Array.from({
                    length: Math.min(
                      4,
                      filteredItems.length - visibleItems.length
                    ),
                  }).map((_, idx) => (
                    <BrowseCardSkeleton key={`more-skeleton-${idx}`} />
                  ))}
              </div>

              {hasMore && !loadingMore && (
                <div className="mt-8 flex justify-center">
                  <button
                    type="button"
                    onClick={handleLoadMore}
                    className="cursor-pointer rounded-[14px] bg-[#111111] px-7 py-3 text-[14px] font-medium tracking-[-0.01em] text-white transition-colors duration-150 hover:bg-[#2a2a2a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
                  >
                    Load more
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Bottom Sheet Drawer */}
      {mobileFiltersOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Filter items"
          className="fixed inset-0 z-50 flex items-end lg:hidden"
        >
          <div
            aria-hidden="true"
            onClick={() => setMobileFiltersOpen(false)}
            className="fixed inset-0 bg-black/45"
          />

          <div className="relative z-10 flex max-h-[85vh] w-full flex-col rounded-t-[24px] bg-white">
            <div className="flex items-center justify-between border-b border-black/[0.08] px-6 py-4">
              <span className="text-[15px] font-semibold text-[#141416]">
                Filter results
              </span>
              <button
                type="button"
                aria-label="Close filters"
                onClick={() => setMobileFiltersOpen(false)}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#5c5d63] transition-colors hover:bg-black/5 hover:text-[#111111] focus-visible:outline-2 focus-visible:outline-[#111111]"
              >
                <svg
                  aria-hidden="true"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                >
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5">
              <BrowseFiltersPanel
                filters={draftFilters}
                categoryCounts={categoryCounts}
                idPrefix="mobile"
                onToggleCategory={(slug) =>
                  setDraftFilters((prev) => toggleCategory(prev, slug))
                }
                onPriceChange={(min, max) =>
                  setDraftFilters((prev) => ({
                    ...prev,
                    minPrice: min > 0 ? min : undefined,
                    maxPrice: max < MAX_PRICE_CAP ? max : undefined,
                  }))
                }
                onDistanceChange={(distance) =>
                  setDraftFilters((prev) => ({
                    ...prev,
                    maxDistance: distance,
                  }))
                }
                onMinRatingChange={(minRating) =>
                  setDraftFilters((prev) => ({ ...prev, minRating }))
                }
                onToggleCondition={(condition) =>
                  setDraftFilters((prev) => toggleCondition(prev, condition))
                }
                onAvailableTodayChange={(value) =>
                  setDraftFilters((prev) => ({
                    ...prev,
                    availableToday: value || undefined,
                  }))
                }
                onClearAll={() => {
                  setDraftFilters({});
                }}
              />
            </div>

            <div className="flex items-center gap-3 border-t border-black/[0.08] px-6 py-4">
              <button
                type="button"
                onClick={clearAllFilters}
                className="h-11 flex-1 cursor-pointer rounded-[14px] border border-black/15 bg-white text-[14px] font-medium text-[#141416] transition-colors hover:bg-[#f4f4f5] focus-visible:outline-2 focus-visible:outline-[#111111]"
              >
                Clear all
              </button>
              <button
                type="button"
                onClick={() => {
                  applyFiltersToUrl(draftFilters);
                  setMobileFiltersOpen(false);
                }}
                className="h-11 flex-[2] cursor-pointer rounded-[14px] bg-[#111111] text-[14px] font-medium text-white transition-colors hover:bg-[#2a2a2a] focus-visible:outline-2 focus-visible:outline-[#111111]"
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
