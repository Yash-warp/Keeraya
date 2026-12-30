"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { mapCategoryChipToFilter } from "@/lib/validation";
import { Navbar } from "./Navbar";

function SquareN() {
  return (
    <span className="relative inline-block align-baseline">
      <span className="sr-only">n</span>
      <svg
        aria-hidden="true"
        viewBox="0 0 54 55"
        fill="currentColor"
        className="inline-block align-baseline"
        style={{
          width: "0.525em",
          height: "0.545em",
          marginLeft: "0.028em",
          marginRight: "0.025em",
        }}
      >
        <path d="M0 0H54V55H44.6V9.2H9.4V55H0V0Z" />
      </svg>
    </span>
  );
}

function SlabRedDotI() {
  return (
    <span className="relative inline-block align-baseline">
      <span className="sr-only">i</span>
      <svg
        aria-hidden="true"
        viewBox="0 0 34 73"
        fill="none"
        className="inline-block align-baseline"
        style={{
          width: "0.34em",
          height: "0.73em",
          marginLeft: "0.02em",
          marginRight: "0.015em",
        }}
      >
        <rect x="11.8" y="0" width="10" height="10" fill="#e81e1e" />
        <path
          d="M4 18.5H21.8V65.2H32V73H2V65.2H11.8V26.3H4V18.5Z"
          fill="currentColor"
        />
      </svg>
    </span>
  );
}

interface FloatingPillProps {
  label: string;
  href: string;
  className?: string;
  delay?: string;
}

function FloatingPill({
  label,
  href,
  className = "",
  delay = "0s",
}: FloatingPillProps) {
  return (
    <div
      className={`pointer-events-auto absolute z-10 hidden select-none md:block ${className}`}
    >
      <Link
        href={href}
        className="floating-pill animate-chip-float inline-flex items-center justify-center whitespace-nowrap rounded-full px-3.5 py-1.5 text-[11px] font-medium tracking-[-0.01em] text-[#686a72] transition-colors hover:text-[#141416]"
        style={{ animationDelay: delay }}
      >
        {label}
      </Link>
    </div>
  );
}

export function HeroSection() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      router.push(`/items?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/items");
    }
  };

  return (
    <section className="relative flex min-h-[100svh] w-full flex-col overflow-hidden bg-transparent">
      <Navbar />

      {/* Main Centered Hero Content */}
      <div className="relative z-20 mx-auto flex w-full max-w-[1440px] flex-1 flex-col items-center justify-between px-6 pt-[calc(70px+9.5vh)] pb-[13.5vh] sm:pt-[calc(74px+11vh)] sm:pb-[14.5vh]">
        <div className="flex flex-col items-center text-center">
          <h1
            aria-label="Why Buy It? Someone Nearby Has It."
            className="font-[family-name:var(--font-bricolage)] text-[42px] font-semibold leading-[1.09] tracking-[-0.03em] text-[#141416] sm:text-[58px] md:text-[70px] lg:text-[74px]"
          >
            <span className="block">
              Why Buy <SlabRedDotI />t?
            </span>
            <span className="block">
              Someo<SquareN />e Nearby Has <SlabRedDotI />t
              <span
                aria-hidden="true"
                className="ml-[0.04em] inline-block bg-[#e81e1e] align-baseline"
                style={{
                  width: "0.092em",
                  height: "0.092em",
                }}
              />
            </span>
          </h1>

          <p className="mt-5 max-w-[600px] text-[14px] font-normal leading-[1.52] tracking-[-0.01em] text-[#66686e] sm:text-[15.5px]">
            That camera for one trip, that drill for one hole, that lab coat
            <br className="hidden sm:inline" /> you forgot about till 8 am.
            Borrow it instead.
          </p>

          <Link
            href="/login?mode=signup"
            className="dark-pill-btn mt-8 inline-flex cursor-pointer items-center gap-2 rounded-[14px] px-7 py-3.5 text-[15px] font-medium tracking-[-0.01em] text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
          >
            <span>Join Keeraya</span>
            <svg
              aria-hidden="true"
              width="12"
              height="10"
              viewBox="0 0 12 10"
              fill="none"
              className="mt-[1px] text-[#ef2323]"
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
        </div>

        {/* Bottom Floating Frosted Search Bar + Red Diamond Action Button */}
        <form
          onSubmit={handleSubmit}
          className="mt-10 flex w-full max-w-[600px] items-center justify-center gap-3 sm:mt-12"
        >
          <div className="frosted-search-bar flex h-[50px] flex-1 items-center rounded-full px-5 sm:h-[54px]">
            <span
              aria-hidden="true"
              className="flex h-7 w-7 shrink-0 items-center justify-center text-[#4b4c52]"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <circle
                  cx="11"
                  cy="11"
                  r="7"
                  stroke="currentColor"
                  strokeWidth="1.75"
                />
                <path
                  d="M20 20L16 16"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                />
              </svg>
            </span>

            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Find what you want..."
              aria-label="Find what you want"
              className="mx-3.5 min-w-0 flex-1 bg-transparent text-[13.5px] font-normal tracking-[-0.005em] text-[#151517] placeholder:text-[#8c8e95] focus:outline-none sm:text-[14px]"
            />

            <button
              type="submit"
              aria-label="Search"
              className="flex h-7 w-7 cursor-pointer items-center justify-center text-[#73757c] transition-colors hover:text-[#151517]"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M21.5 3.5L10.5 14.5M21.5 3.5L14.5 21L10.5 14.5M21.5 3.5L3 10.5L10.5 14.5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>

          <Link
            href="/list"
            title="List an item"
            aria-label="List an item"
            className="frosted-search-bar flex h-[50px] w-[50px] shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors duration-150 hover:bg-white/95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111] sm:h-[54px] sm:w-[54px]"
          >
            <span className="h-[13.5px] w-[13.5px] rotate-45 rounded-[2.5px] bg-[#e81e1e] sm:h-[14.5px] sm:w-[14.5px]" />
          </Link>
        </form>
      </div>

      {/* Floating Pills Centered Directly on the Red SVG Spline across all screen widths */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 hidden h-[100svh] md:block">
        <FloatingPill
          label="Camera"
          href={`/items?category=${encodeURIComponent(mapCategoryChipToFilter("Camera"))}`}
          delay="0s"
          className="left-[23.5%] top-[93.78%] -translate-x-1/2 -translate-y-1/2 -rotate-[8deg]"
        />
        <FloatingPill
          label="Lend Anything"
          href="/list"
          delay="0.7s"
          className="left-[50%] top-[71.02%] -translate-x-1/2 -translate-y-1/2"
        />
        <FloatingPill
          label="Drill"
          href={`/items?category=${encodeURIComponent(mapCategoryChipToFilter("Drill"))}`}
          delay="1.4s"
          className="left-[72.75%] top-[70.68%] -translate-x-1/2 -translate-y-1/2 rotate-[3.5deg]"
        />
        <FloatingPill
          label="Cycle"
          href={`/items?category=${encodeURIComponent(mapCategoryChipToFilter("Cycle"))}`}
          delay="2.1s"
          className="left-[84.47%] top-[45.57%] -translate-x-1/2 -translate-y-1/2 rotate-[5deg]"
        />
        <FloatingPill
          label="Gaming Console"
          href={`/items?category=${encodeURIComponent(mapCategoryChipToFilter("Gaming Console"))}`}
          delay="2.8s"
          className="left-[93.26%] top-[17.92%] -translate-x-1/2 -translate-y-1/2 -rotate-[4deg]"
        />
      </div>
    </section>
  );
}
