"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";

interface TrustPoint {
  num: string;
  title: string;
  description: string;
  renderIcon: (drawn: boolean) => React.ReactNode;
}

function strokeProps(drawn: boolean, delayMs = 0) {
  return {
    pathLength: 1,
    className: drawn ? "trust-stroke-draw" : "trust-stroke-ready",
    style: { animationDelay: `${delayMs}ms` },
  };
}

const TRUST_POINTS: TrustPoint[] = [
  {
    num: "01",
    title: "Know who you're dealing with",
    description: "Sign up with a verified phone number or college email.",
    renderIcon: (drawn) => (
      <svg
        aria-hidden="true"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path
          d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"
          {...strokeProps(drawn, 0)}
        />
        <path
          d="m9 12 2 2 4-4"
          stroke="#e81e1e"
          {...strokeProps(drawn, 200)}
        />
      </svg>
    ),
  },
  {
    num: "02",
    title: "Deposit agreed upfront",
    description: "Both sides see the amount before confirming.",
    renderIcon: (drawn) => (
      <svg
        aria-hidden="true"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect
          x="3"
          y="11"
          width="18"
          height="10"
          rx="2"
          {...strokeProps(drawn, 0)}
        />
        <path d="M7 11V7a5 5 0 0 1 10 0v4" {...strokeProps(drawn, 180)} />
        <circle
          cx="12"
          cy="16"
          r="1.25"
          stroke="#e81e1e"
          {...strokeProps(drawn, 300)}
        />
      </svg>
    ),
  },
  {
    num: "03",
    title: "Photos at handover",
    description: "Record the item's condition when it leaves and returns.",
    renderIcon: (drawn) => (
      <svg
        aria-hidden="true"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path
          d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"
          {...strokeProps(drawn, 0)}
        />
        <circle
          cx="12"
          cy="13"
          r="3.2"
          stroke="#e81e1e"
          {...strokeProps(drawn, 200)}
        />
      </svg>
    ),
  },
  {
    num: "04",
    title: "Two-way reviews",
    description: "Owners and borrowers rate each other.",
    renderIcon: (drawn) => (
      <svg
        aria-hidden="true"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path
          d="M12 2.5 14.9 8.4l6.5.9-4.7 4.6 1.1 6.5L12 17.3l-5.8 3.1 1.1-6.5L2.6 9.3l6.5-.9L12 2.5Z"
          {...strokeProps(drawn, 0)}
        />
        <path
          d="M9 12.2 11 14l4-4"
          stroke="#e81e1e"
          {...strokeProps(drawn, 220)}
        />
      </svg>
    ),
  },
];

function TrustRow({
  point,
  index,
  isActive,
  onActivate,
  setRowElement,
}: {
  point: TrustPoint;
  index: number;
  isActive: boolean;
  onActivate: (idx: number) => void;
  setRowElement: (idx: number, el: HTMLButtonElement | null) => void;
}) {
  const [drawn, setDrawn] = useState(false);
  const rowRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const el = rowRef.current;
    if (!el) return;

    const drawObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setDrawn(true);
          drawObserver.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    drawObserver.observe(el);

    return () => {
      drawObserver.disconnect();
    };
  }, []);

  return (
    <button
      ref={(el) => {
        rowRef.current = el;
        setRowElement(index, el);
      }}
      type="button"
      aria-pressed={isActive}
      onMouseEnter={() => onActivate(index)}
      onFocus={() => onActivate(index)}
      onClick={() => onActivate(index)}
      className={`flex h-full w-full cursor-pointer items-center gap-4 rounded-[16px] border bg-white p-5 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111] ${
        isActive
          ? "border-[#e81e1e]"
          : "border-black/10 hover:border-black/25"
      }`}
    >
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[12px] border border-black/10 bg-[#FAFAFA] text-[#141416]">
        {point.renderIcon(drawn)}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="font-[family-name:var(--font-bricolage)] text-[13px] font-extrabold tracking-[-0.02em] text-[#e81e1e]">
            {point.num}
          </span>
          <h3 className="text-[17px] font-semibold tracking-[-0.02em] text-[#141416] sm:text-[18.5px]">
            {point.title}
          </h3>
        </div>
        <p className="mt-1 text-[14px] font-normal leading-[1.45] text-[#5c5d63] sm:text-[15px]">
          {point.description}
        </p>
      </div>
    </button>
  );
}

function slipRingClass(active: boolean) {
  return `rounded-[12px] p-2.5 transition-colors duration-150 ${
    active
      ? "ring-2 ring-[#e81e1e] bg-[#e81e1e]/[0.03]"
      : "ring-1 ring-transparent"
  }`;
}

export function TrustAndSafety() {
  const [activeStep, setActiveStep] = useState(0);
  const sectionRef = useRef<HTMLElement | null>(null);
  const rowRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const setRowElement = (idx: number, el: HTMLButtonElement | null) => {
    rowRefs.current[idx] = el;
  };

  useEffect(() => {
    const handleScroll = () => {
      const sectionEl = sectionRef.current;
      if (!sectionEl) return;

      const sectionRect = sectionEl.getBoundingClientRect();
      if (sectionRect.bottom <= 0 || sectionRect.top >= window.innerHeight) {
        return;
      }

      const row0 = rowRefs.current[0];
      if (!row0) return;
      const row0Rect = row0.getBoundingClientRect();

      // Keep Step 01 active when landing on #safety from the navbar or while entering the section
      if (sectionRect.top >= 20 || row0Rect.top >= window.innerHeight * 0.25) {
        setActiveStep(0);
        return;
      }

      const targetY = window.innerHeight * 0.35;
      let closestIdx = 0;
      let closestDist = Infinity;

      rowRefs.current.forEach((el, idx) => {
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const center = (rect.top + rect.bottom) / 2;
        const dist = Math.abs(center - targetY);
        if (dist < closestDist) {
          closestDist = dist;
          closestIdx = idx;
        }
      });

      setActiveStep(closestIdx);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <section
      ref={sectionRef}
      id="safety"
      aria-labelledby="trust-safety-heading"
      className="relative z-10 w-full scroll-mt-24 px-8 py-9 md:py-14"
      style={{
        backgroundColor: "#F6F4F2",
        backgroundImage:
          "linear-gradient(to right, rgba(0, 0, 0, 0.032) 1px, transparent 1px), linear-gradient(to bottom, rgba(0, 0, 0, 0.032) 1px, transparent 1px)",
        backgroundSize: "68px 68px",
        backgroundPosition: "center top",
      }}
    >
      <div className="mx-auto max-w-[1440px]">
        {/* Full-width Top Header Row */}
        <div className="mb-8 flex flex-col items-start gap-3 md:flex-row md:items-baseline md:justify-between">
          <h2
            id="trust-safety-heading"
            className="m-0 p-0 font-[family-name:var(--font-bricolage)] text-[30px] font-extrabold leading-[1.08] tracking-[-0.04em] text-[#141416] md:text-[44px]"
          >
            Borrow without the worry<span className="text-[#e81e1e]">.</span>
          </h2>

          <a
            href="/safety"
            className="m-0 inline-flex shrink-0 items-baseline gap-2 p-0 text-[14.5px] font-medium tracking-[-0.01em] text-[#141416] underline decoration-black/20 underline-offset-4 transition-colors duration-150 hover:text-[#e81e1e] hover:decoration-[#e81e1e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
          >
            <span>Read safety rules</span>
            <svg
              aria-hidden="true"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="self-center text-[#e81e1e]"
            >
              <path d="M5 12h14" />
              <path d="m13 6 6 6-6 6" />
            </svg>
          </Link>
        </div>

        {/* Aligned Columns: Rental Slip (Left) & 4 Equal-Height Rows (Right) */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch lg:gap-12">
          {/* Left Column: Tilted White Rental Slip Ticket */}
          <div className="flex flex-col lg:col-span-5">
            <div className="relative flex flex-1 -rotate-[1.5deg] flex-col justify-between rounded-[20px] border border-black/10 bg-white p-5 sm:p-6">
              {/* Corner Stamp placed clear of the booking number */}
              <div
                aria-label="Protected by rules"
                className="pointer-events-none absolute -top-3 right-5 z-10 rotate-[7deg] rounded-[6px] border-2 border-[#e81e1e] bg-white px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.12em] text-[#e81e1e]"
              >
                PROTECTED BY RULES
              </div>

              <div className="flex items-center gap-2 pr-36 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#76787e]">
                <span>Sample booking</span>
                <span aria-hidden="true">·</span>
                <span>#KR-4092</span>
              </div>

            {/* Highlight 01: Item + Verified Owner */}
            <div className={`mt-3 ${slipRingClass(activeStep === 0)}`}>
              <div className="flex items-center gap-3.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/items/camera.jpg"
                  alt="Fujifilm camera sample booking"
                  draggable={false}
                  className="h-14 w-14 shrink-0 rounded-[10px] border border-black/10 object-cover"
                />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[15px] font-semibold text-[#141416]">
                    Fujifilm X-T5 Camera
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-[12px] text-[#5c5d63]">
                    <span>Owner: Aarav M.</span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#E8F8F0] px-2 py-0.5 text-[10.5px] font-semibold text-[#156f42]">
                      <svg
                        aria-hidden="true"
                        width="10"
                        height="10"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M20 6 9 17l-5-5" />
                      </svg>
                      Verified
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Highlight 02: Dates & Deposit */}
            <div className={`mt-2 ${slipRingClass(activeStep === 1)}`}>
              <div className="grid grid-cols-2 gap-3 text-[12.5px]">
                <div>
                  <span className="block text-[11px] text-[#76787e]">Dates</span>
                  <span className="font-medium text-[#141416]">
                    16–17 Dec · 2 days
                  </span>
                </div>
                <div className="text-right">
                  <span className="block text-[11px] text-[#76787e]">
                    Deposit agreed
                  </span>
                  <span className="font-semibold text-[#141416]">₹2,000</span>
                </div>
              </div>
            </div>

            {/* Ticket Dashed Tear Line with Side Notches */}
            <div className="relative -mx-5 my-4 flex items-center sm:-mx-6">
              <span
                aria-hidden="true"
                className="-ml-[11px] h-5 w-5 shrink-0 rounded-full border border-black/10 bg-[#F6F4F2]"
              />
              <div className="w-full border-t border-dashed border-black/15" />
              <span
                aria-hidden="true"
                className="-mr-[11px] h-5 w-5 shrink-0 rounded-full border border-black/10 bg-[#F6F4F2]"
              />
            </div>

            {/* Highlight 03: Two Handover Thumbnails (Before / After) */}
            <div className={slipRingClass(activeStep === 2)}>
              <div className="mb-2 flex items-center justify-between text-[11px] font-medium text-[#76787e]">
                <span>Handover photos</span>
                <span>2 logged</span>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {[
                  { label: "Before", time: "16 Dec · 9:10 AM" },
                  { label: "After", time: "17 Dec · 6:40 PM" },
                ].map((thumb) => (
                  <div
                    key={thumb.label}
                    className="flex items-center gap-2 rounded-[10px] border border-black/10 bg-[#FAFAFA] p-1.5"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/items/camera.jpg"
                      alt={`${thumb.label} handover condition`}
                      draggable={false}
                      className="h-9 w-9 shrink-0 rounded-[7px] object-cover"
                    />
                    <div className="min-w-0">
                      <span className="block text-[11px] font-semibold text-[#141416]">
                        {thumb.label}
                      </span>
                      <span className="block truncate text-[10px] text-[#76787e]">
                        {thumb.time}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Highlight 04: 5-Star Review */}
            <div className={`mt-2 ${slipRingClass(activeStep === 3)}`}>
              <div className="flex items-center justify-between gap-2">
                <div
                  aria-label="5 out of 5 stars"
                  className="flex items-center gap-0.5 text-[#e81e1e]"
                >
                  {Array.from({ length: 5 }).map((_, i) => (
                    <svg
                      key={i}
                      aria-hidden="true"
                      width="13"
                      height="13"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                    >
                      <path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                    </svg>
                  ))}
                  <span className="ml-1.5 text-[11.5px] font-semibold text-[#141416]">
                    5.0
                  </span>
                </div>
                <span className="text-[11px] text-[#76787e]">
                  Two-way review
                </span>
              </div>
              <p className="mt-1 text-[12px] text-[#5c5d63]">
                &ldquo;Returned spotless, super easy handover.&rdquo;
              </p>
            </div>
          </div>
        </div>

          {/* Right Column: 4 Equal-Height White Rows (01-04) */}
          <div className="flex flex-col gap-3.5 lg:col-span-7 lg:grid lg:grid-rows-4 lg:gap-3.5">
            {TRUST_POINTS.map((point, index) => (
              <TrustRow
                key={point.num}
                point={point}
                index={index}
                isActive={activeStep === index}
                onActivate={setActiveStep}
                setRowElement={setRowElement}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
