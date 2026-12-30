"use client";

import React from "react";
import {
  BROWSE_CATEGORIES,
  CONDITION_OPTIONS,
  DISTANCE_OPTIONS,
  type BrowseCategorySlug,
  type BrowseFilters,
  type ItemCondition,
} from "@/data/items";

export const MAX_PRICE_CAP = 2000;

const RANGE_INPUT_CLASS =
  "pointer-events-none absolute inset-0 h-full w-full appearance-none bg-transparent [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:cursor-pointer [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-white [&::-moz-range-thumb]:bg-[#111111] [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:bg-[#111111]";

interface BrowseFiltersPanelProps {
  filters: BrowseFilters;
  categoryCounts: Record<BrowseCategorySlug, number>;
  idPrefix: string;
  onToggleCategory: (slug: BrowseCategorySlug) => void;
  onPriceChange: (min: number, max: number) => void;
  onDistanceChange: (distance?: number) => void;
  onMinRatingChange: (minRating?: number) => void;
  onToggleCondition: (condition: ItemCondition) => void;
  onAvailableTodayChange: (value: boolean) => void;
  onClearAll: () => void;
}

export function BrowseFiltersPanel({
  filters,
  categoryCounts,
  idPrefix,
  onToggleCategory,
  onPriceChange,
  onDistanceChange,
  onMinRatingChange,
  onToggleCondition,
  onAvailableTodayChange,
  onClearAll,
}: BrowseFiltersPanelProps) {
  const minVal = Math.max(0, Math.min(filters.minPrice ?? 0, MAX_PRICE_CAP));
  const maxVal = Math.max(
    minVal,
    Math.min(filters.maxPrice ?? MAX_PRICE_CAP, MAX_PRICE_CAP)
  );
  const minPct = (minVal / MAX_PRICE_CAP) * 100;
  const maxPct = (maxVal / MAX_PRICE_CAP) * 100;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-[15px] font-semibold tracking-[-0.015em] text-[#141416]">
          Filters
        </h2>
        <button
          type="button"
          onClick={onClearAll}
          className="cursor-pointer rounded text-[12.5px] font-medium text-[#e81e1e] transition-colors hover:text-[#b3261e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
        >
          Clear all
        </button>
      </div>

      {/* Categories */}
      <fieldset className="border-t border-black/[0.08] pt-5">
        <legend className="text-[13px] font-semibold tracking-[-0.01em] text-[#141416]">
          Category
        </legend>
        <div className="mt-3 space-y-2.5">
          {BROWSE_CATEGORIES.map((cat) => {
            const checked = (filters.categories ?? []).includes(cat.slug);
            const inputId = `${idPrefix}-cat-${cat.slug}`;
            return (
              <label
                key={cat.slug}
                htmlFor={inputId}
                className="flex cursor-pointer items-center justify-between gap-2 text-[13.5px] text-[#3a3b40]"
              >
                <span className="flex items-center gap-2.5">
                  <input
                    id={inputId}
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleCategory(cat.slug)}
                    className="h-4 w-4 cursor-pointer rounded border-black/25 accent-[#e81e1e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
                  />
                  <span className={checked ? "font-medium text-[#141416]" : ""}>
                    {cat.label}
                  </span>
                </span>
                <span className="text-[12px] text-[#76787e]">
                  {categoryCounts[cat.slug] ?? 0}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {/* Price per day */}
      <fieldset className="border-t border-black/[0.08] pt-5">
        <legend className="text-[13px] font-semibold tracking-[-0.01em] text-[#141416]">
          Price per day
        </legend>

        {/* Dual Range Slider */}
        <div className="relative mt-4 h-6">
          <div className="absolute top-1/2 right-0 left-0 h-1.5 -translate-y-1/2 rounded-full bg-[#e4e4e7]" />
          <div
            className="pointer-events-none absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-[#111111]"
            style={{ left: `${minPct}%`, right: `${100 - maxPct}%` }}
          />
          <input
            type="range"
            min={0}
            max={MAX_PRICE_CAP}
            step={10}
            value={minVal}
            aria-label="Minimum price slider"
            onChange={(e) => {
              const nextMin = Math.min(Number(e.target.value), maxVal);
              onPriceChange(nextMin, maxVal);
            }}
            className={`${RANGE_INPUT_CLASS} ${
              minVal > MAX_PRICE_CAP - 150 ? "z-20" : "z-10"
            }`}
          />
          <input
            type="range"
            min={0}
            max={MAX_PRICE_CAP}
            step={10}
            value={maxVal}
            aria-label="Maximum price slider"
            onChange={(e) => {
              const nextMax = Math.max(Number(e.target.value), minVal);
              onPriceChange(minVal, nextMax);
            }}
            className={`${RANGE_INPUT_CLASS} z-10`}
          />
        </div>

        {/* Min / Max Numeric Inputs */}
        <div className="mt-3 grid grid-cols-2 gap-2.5">
          <div>
            <label
              htmlFor={`${idPrefix}-min-price`}
              className="block text-[11px] font-medium text-[#6b6d75]"
            >
              Min (₹)
            </label>
            <input
              id={`${idPrefix}-min-price`}
              type="number"
              min={0}
              max={maxVal}
              value={minVal}
              onChange={(e) => {
                const raw = Number(e.target.value);
                const clamped = Number.isNaN(raw)
                  ? 0
                  : Math.max(0, Math.min(raw, maxVal));
                onPriceChange(clamped, maxVal);
              }}
              className="mt-1 h-9 w-full rounded-[10px] border border-black/15 bg-white px-2.5 text-[13px] text-[#141416] focus:border-[#111111] focus:outline-none focus-visible:outline-2 focus-visible:outline-[#111111]"
            />
          </div>
          <div>
            <label
              htmlFor={`${idPrefix}-max-price`}
              className="block text-[11px] font-medium text-[#6b6d75]"
            >
              Max (₹)
            </label>
            <input
              id={`${idPrefix}-max-price`}
              type="number"
              min={minVal}
              max={MAX_PRICE_CAP}
              value={maxVal}
              onChange={(e) => {
                const raw = Number(e.target.value);
                const clamped = Number.isNaN(raw)
                  ? MAX_PRICE_CAP
                  : Math.min(MAX_PRICE_CAP, Math.max(raw, minVal));
                onPriceChange(minVal, clamped);
              }}
              className="mt-1 h-9 w-full rounded-[10px] border border-black/15 bg-white px-2.5 text-[13px] text-[#141416] focus:border-[#111111] focus:outline-none focus-visible:outline-2 focus-visible:outline-[#111111]"
            />
          </div>
        </div>
      </fieldset>

      {/* Distance */}
      <fieldset className="border-t border-black/[0.08] pt-5">
        <legend className="text-[13px] font-semibold tracking-[-0.01em] text-[#141416]">
          Distance
        </legend>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {DISTANCE_OPTIONS.map((km) => {
            const active = filters.maxDistance === km;
            return (
              <button
                key={km}
                type="button"
                aria-pressed={active}
                onClick={() => onDistanceChange(active ? undefined : km)}
                className={`h-9 cursor-pointer rounded-[10px] border text-[12.5px] font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111] ${
                  active
                    ? "border-[#111111] bg-[#111111] text-white"
                    : "border-black/15 bg-white text-[#3a3b40] hover:border-black/30 hover:bg-[#f4f4f5]"
                }`}
              >
                {km} km
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* Rating */}
      <fieldset className="border-t border-black/[0.08] pt-5">
        <legend className="text-[13px] font-semibold tracking-[-0.01em] text-[#141416]">
          Rating
        </legend>
        <label
          htmlFor={`${idPrefix}-rating-4`}
          className="mt-3 flex cursor-pointer items-center gap-2.5 text-[13.5px] text-[#3a3b40]"
        >
          <input
            id={`${idPrefix}-rating-4`}
            type="checkbox"
            checked={filters.minRating === 4}
            onChange={(e) => onMinRatingChange(e.target.checked ? 4 : undefined)}
            className="h-4 w-4 cursor-pointer rounded border-black/25 accent-[#e81e1e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
          />
          <span
            className={
              filters.minRating === 4 ? "font-medium text-[#141416]" : ""
            }
          >
            4+ stars
          </span>
        </label>
      </fieldset>

      {/* Condition */}
      <fieldset className="border-t border-black/[0.08] pt-5">
        <legend className="text-[13px] font-semibold tracking-[-0.01em] text-[#141416]">
          Condition
        </legend>
        <div className="mt-3 space-y-2.5">
          {CONDITION_OPTIONS.map((cond) => {
            const checked = (filters.conditions ?? []).includes(cond);
            const inputId = `${idPrefix}-cond-${cond.toLowerCase().replace(/\s+/g, "-")}`;
            return (
              <label
                key={cond}
                htmlFor={inputId}
                className="flex cursor-pointer items-center gap-2.5 text-[13.5px] text-[#3a3b40]"
              >
                <input
                  id={inputId}
                  type="checkbox"
                  checked={checked}
                  onChange={() => onToggleCondition(cond)}
                  className="h-4 w-4 cursor-pointer rounded border-black/25 accent-[#e81e1e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
                />
                <span className={checked ? "font-medium text-[#141416]" : ""}>
                  {cond}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {/* Available today toggle */}
      <div className="flex items-center justify-between border-t border-black/[0.08] pt-5">
        <label
          htmlFor={`${idPrefix}-available-today`}
          className="cursor-pointer text-[13.5px] font-medium text-[#141416]"
        >
          Available today
        </label>
        <button
          id={`${idPrefix}-available-today`}
          type="button"
          role="switch"
          aria-checked={Boolean(filters.availableToday)}
          onClick={() => onAvailableTodayChange(!filters.availableToday)}
          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111] ${
            filters.availableToday
              ? "border-[#e81e1e] bg-[#e81e1e]"
              : "border-black/15 bg-[#e4e4e7]"
          }`}
        >
          <span
            className={`inline-block h-4 w-4 rounded-full bg-white transition-transform duration-150 ${
              filters.availableToday ? "translate-x-[22px]" : "translate-x-[3px]"
            }`}
          />
        </button>
      </div>
    </div>
  );
}
