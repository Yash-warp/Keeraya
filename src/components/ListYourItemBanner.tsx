"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";

interface CalculatorItem {
  id: string;
  label: string;
  category: string;
  rate: number;
}

const CALCULATOR_ITEMS: CalculatorItem[] = [
  { id: "camera", label: "Camera", category: "Cameras", rate: 399 },
  { id: "drill", label: "Drill", category: "Tools", rate: 99 },
  { id: "cycle", label: "Cycle", category: "Cycles", rate: 119 },
  { id: "speaker", label: "Speaker", category: "Speakers", rate: 149 },
];

export function ListYourItemBanner() {
  const { isLoggedIn } = useAuth();
  const [selectedId, setSelectedId] = useState<string>("camera");
  const [days, setDays] = useState<number>(6);

  const selectedItem =
    CALCULATOR_ITEMS.find((item) => item.id === selectedId) ??
    CALCULATOR_ITEMS[0];
  const targetAmount = selectedItem.rate * days;

  const [displayAmount, setDisplayAmount] = useState<number>(targetAmount);
  const currentAmountRef = useRef<number>(targetAmount);

  useEffect(() => {
    const startValue = currentAmountRef.current;
    const endValue = targetAmount;
    if (startValue === endValue) return;

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reducedMotion) {
      const raf = requestAnimationFrame(() => {
        currentAmountRef.current = endValue;
        setDisplayAmount(endValue);
      });
      return () => cancelAnimationFrame(raf);
    }

    const duration = 280;
    const startTime = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const nextValue = Math.round(
        startValue + (endValue - startValue) * eased
      );
      currentAmountRef.current = nextValue;
      setDisplayAmount(nextValue);

      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [targetAmount]);

  return (
    <section
      aria-labelledby="list-item-banner-heading"
      className="relative z-10 w-full bg-[#FAFAFA] px-5 py-9 sm:px-8 md:py-14"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="grid grid-cols-1 gap-8 rounded-[24px] bg-[#B3261E] p-6 sm:p-10 lg:grid-cols-12 lg:items-center lg:gap-12 lg:p-12">
          {/* Left Copy & CTA */}
          <div className="lg:col-span-6">
            <h2
              id="list-item-banner-heading"
              className="font-[family-name:var(--font-bricolage)] text-[30px] font-extrabold leading-[1.08] tracking-[-0.04em] text-white md:text-[44px]"
            >
              Got stuff gathering dust?
            </h2>

            <p className="mt-3 text-[15px] font-normal leading-[1.5] text-white/90 sm:text-[16.5px]">
              List it and earn when someone borrows it.
            </p>

            <Link
              href={`/list?category=${encodeURIComponent(selectedItem.category)}&rate=${selectedItem.rate}`}
              className="mt-8 inline-flex cursor-pointer items-center gap-2 rounded-full bg-white px-7 py-3.5 text-[14.5px] font-semibold tracking-[-0.01em] text-[#111111] transition-colors duration-150 hover:bg-[#EAEAEA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <span>List your item</span>
              <svg
                aria-hidden="true"
                width="12"
                height="10"
                viewBox="0 0 12 10"
                fill="none"
                className="mt-[1px] text-[#E81E1E]"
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

          {/* Right White Earnings Calculator Card */}
          <div className="lg:col-span-6">
            <div className="rounded-[20px] bg-white p-6 text-[#141416] sm:p-7">
              <div className="text-[12.5px] font-semibold uppercase tracking-[0.06em] text-[#76787e]">
                Pick an item
              </div>

              <div
                role="group"
                aria-label="Select an item to estimate earnings"
                className="mt-3 flex flex-wrap gap-2"
              >
                {CALCULATOR_ITEMS.map((item) => {
                  const isActive = item.id === selectedId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setSelectedId(item.id)}
                      className={`cursor-pointer rounded-full px-3.5 py-1.5 text-[13px] font-medium tracking-[-0.01em] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111] ${
                        isActive
                          ? "bg-[#111111] text-white hover:bg-[#2A2A2A]"
                          : "bg-[#F3F3F5] text-[#4b4c52] hover:bg-[#E7E7EC] hover:text-[#141416]"
                      }`}
                    >
                      {item.label} ₹{item.rate}
                    </button>
                  );
                })}
              </div>

              <div className="mt-6">
                <div className="flex items-center justify-between text-[13.5px]">
                  <label
                    htmlFor="days-per-month-slider"
                    className="font-medium text-[#5c5d63]"
                  >
                    Days rented per month
                  </label>
                  <span className="font-semibold tabular-nums text-[#141416]">
                    {days} {days === 1 ? "day" : "days"}
                  </span>
                </div>

                <input
                  id="days-per-month-slider"
                  type="range"
                  min={1}
                  max={15}
                  value={days}
                  onChange={(e) => setDays(Number(e.target.value))}
                  className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-full bg-[#ECECEF] accent-[#E81E1E]"
                />

                <div className="mt-1.5 flex justify-between text-[11px] text-[#8c8e95]">
                  <span>1 day</span>
                  <span>15 days</span>
                </div>
              </div>

              <div className="mt-6 border-t border-black/10 pt-5">
                <div className="text-[15px] font-medium text-[#141416] sm:text-[17px]">
                  You could earn{" "}
                  <span className="font-[family-name:var(--font-bricolage)] text-[28px] font-extrabold tracking-[-0.03em] text-[#E81E1E] tabular-nums sm:text-[34px]">
                    ₹{displayAmount.toLocaleString("en-IN")}
                  </span>{" "}
                  <span className="text-[#5c5d63]">/ month</span>
                </div>
                <p className="mt-1 text-[12px] font-normal text-[#76787e]">
                  Example only, not a guarantee.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
