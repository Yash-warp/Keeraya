"use client";

import React, { useEffect, useRef, useState } from "react";

type FlowMode = "borrow" | "lend";

interface StepConfig {
  label: string;
  title: string;
  description: string;
  preview: (animate: boolean) => React.ReactNode;
}

function SearchPreview({ animate }: { animate: boolean }) {
  const target = "camera";
  const [typedCount, setTypedCount] = useState(0);

  useEffect(() => {
    if (!animate) return;

    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduced) {
      const raf = requestAnimationFrame(() => setTypedCount(target.length));
      return () => cancelAnimationFrame(raf);
    }

    const timers: ReturnType<typeof setTimeout>[] = [];
    for (let i = 1; i <= target.length; i++) {
      timers.push(setTimeout(() => setTypedCount(i), 110 * i));
    }
    return () => timers.forEach(clearTimeout);
  }, [animate]);

  const query = target.slice(0, typedCount);
  const showResults = typedCount >= 4;

  return (
    <div className="flex h-full flex-col justify-between">
      <div className="flex items-center gap-2 rounded-[10px] border border-black/10 bg-[#FAFAFA] px-3 py-2">
        <svg
          aria-hidden="true"
          width="13"
          height="13"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className="shrink-0 text-[#8c8e95]"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
        <span className="text-[12.5px] font-medium text-[#141416]">
          {query}
          {typedCount < target.length && (
            <span className="ml-[1px] inline-block h-[13px] w-[1.5px] translate-y-[2px] bg-[#e81e1e]" />
          )}
        </span>
      </div>

      <div className="mt-2.5 flex flex-col gap-1.5">
        <div
          className={`flex items-center justify-between rounded-[9px] border border-black/[0.07] bg-white px-3 py-2 transition-all duration-300 ${
            showResults
              ? "translate-y-0 opacity-100"
              : "translate-y-1 opacity-0"
          }`}
        >
          <span className="text-[12px] font-medium text-[#141416]">
            Fujifilm Camera
          </span>
          <span className="text-[11px] text-[#66686e]">320 m · ₹299/d</span>
        </div>

        <div
          className={`flex items-center justify-between rounded-[9px] border border-black/[0.07] bg-white px-3 py-2 transition-all duration-300 delay-100 ${
            showResults
              ? "translate-y-0 opacity-100"
              : "translate-y-1 opacity-0"
          }`}
        >
          <span className="text-[12px] font-medium text-[#141416]">
            35mm Prime Kit
          </span>
          <span className="text-[11px] text-[#66686e]">540 m · ₹199/d</span>
        </div>
      </div>
    </div>
  );
}

function CalendarPreview({ animate }: { animate: boolean }) {
  const [stage, setStage] = useState<0 | 1 | 2>(0);

  useEffect(() => {
    if (!animate) return;

    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduced) {
      const raf = requestAnimationFrame(() => setStage(2));
      return () => cancelAnimationFrame(raf);
    }

    const t1 = setTimeout(() => setStage(1), 220);
    const t2 = setTimeout(() => setStage(2), 620);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [animate]);

  const days = [12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25];

  return (
    <div className="flex h-full flex-col justify-between">
      <div className="grid grid-cols-7 gap-1 text-center">
        {["M", "T", "W", "T", "F", "S", "S"].map((d, idx) => (
          <span
            key={`${d}-${idx}`}
            className="text-[10px] font-medium text-[#8c8e95]"
          >
            {d}
          </span>
        ))}
        {days.map((day) => {
          const isSelected = stage >= 1 && (day === 16 || day === 17);
          return (
            <span
              key={day}
              className={`flex h-6 items-center justify-center rounded-[6px] text-[11px] font-medium transition-colors duration-200 ${
                isSelected
                  ? "bg-[#e81e1e] text-white"
                  : "bg-[#FAFAFA] text-[#4b4c52]"
              }`}
            >
              {day}
            </span>
          );
        })}
      </div>

      <div
        className={`mt-2 flex items-center justify-between rounded-[9px] border border-black/[0.07] bg-[#FAFAFA] px-3 py-1.5 transition-opacity duration-300 ${
          stage >= 2 ? "opacity-100" : "opacity-0"
        }`}
      >
        <span className="text-[11.5px] font-medium text-[#141416]">
          16–17 Dec
        </span>
        <span className="rounded-full bg-[#111111] px-2.5 py-0.5 text-[10.5px] font-medium text-white">
          Request sent
        </span>
      </div>
    </div>
  );
}

function ChecklistPreview({ animate }: { animate: boolean }) {
  const [checkedCount, setCheckedCount] = useState(0);

  useEffect(() => {
    if (!animate) return;

    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduced) {
      const raf = requestAnimationFrame(() => setCheckedCount(3));
      return () => cancelAnimationFrame(raf);
    }

    const t1 = setTimeout(() => setCheckedCount(1), 180);
    const t2 = setTimeout(() => setCheckedCount(2), 450);
    const t3 = setTimeout(() => setCheckedCount(3), 720);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [animate]);

  const rows = ["Collected", "Used", "Returned"];

  return (
    <div className="flex h-full flex-col justify-center gap-2">
      {rows.map((label, idx) => {
        const done = checkedCount > idx;
        return (
          <div
            key={label}
            className="flex items-center justify-between rounded-[9px] border border-black/[0.07] bg-[#FAFAFA] px-3 py-2"
          >
            <span
              className={`text-[12px] font-medium transition-colors duration-200 ${
                done ? "text-[#141416]" : "text-[#8c8e95]"
              }`}
            >
              {label}
            </span>
            <span
              className={`flex h-4 w-4 items-center justify-center rounded-full border transition-colors duration-200 ${
                done
                  ? "border-[#e81e1e] bg-[#e81e1e] text-white"
                  : "border-black/20 bg-white text-transparent"
              }`}
            >
              <svg
                aria-hidden="true"
                width="10"
                height="10"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M20 6 9 17l-5-5" />
              </svg>
            </span>
          </div>
        );
      })}
    </div>
  );
}

function ListPreview({ animate }: { animate: boolean }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!animate) return;
    const t = setTimeout(() => setReady(true), 220);
    return () => clearTimeout(t);
  }, [animate]);

  return (
    <div className="flex h-full flex-col justify-between">
      <div className="flex h-[82px] flex-col items-center justify-center gap-1 rounded-[10px] border border-dashed border-black/15 bg-[#FAFAFA] px-3 text-center">
        <svg
          aria-hidden="true"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          className={`transition-colors duration-300 ${
            ready ? "text-[#e81e1e]" : "text-[#8c8e95]"
          }`}
        >
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="17 8 12 3 7 8" />
          <line x1="12" y1="3" x2="12" y2="15" />
        </svg>
        <span className="text-[11.5px] font-medium text-[#5c5d63]">
          {ready ? "camera_photo.jpg added" : "Upload item photo"}
        </span>
      </div>

      <div className="flex items-center justify-between rounded-[9px] border border-black/[0.08] bg-[#FAFAFA] px-3 py-2">
        <span className="text-[11.5px] text-[#66686e]">Daily price</span>
        <span
          className={`text-[12.5px] font-semibold text-[#141416] transition-opacity duration-300 ${
            ready ? "opacity-100" : "opacity-40"
          }`}
        >
          ₹299 / day
        </span>
      </div>
    </div>
  );
}

function AcceptPreview({ animate }: { animate: boolean }) {
  const [accepted, setAccepted] = useState(false);

  useEffect(() => {
    if (!animate) return;
    const t = setTimeout(() => setAccepted(true), 420);
    return () => clearTimeout(t);
  }, [animate]);

  return (
    <div className="flex h-full flex-col justify-center gap-2.5">
      <div className="flex items-center justify-between rounded-[10px] border border-black/[0.08] bg-[#FAFAFA] p-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#111111] text-[12px] font-semibold text-white">
            A
          </span>
          <div>
            <div className="text-[12.5px] font-semibold text-[#141416]">
              Aarav
            </div>
            <div className="text-[11px] text-[#66686e]">16–17 Dec · 2 days</div>
          </div>
        </div>

        <span
          className={`rounded-full px-3 py-1 text-[11px] font-semibold transition-colors duration-200 ${
            accepted
              ? "bg-[#e81e1e] text-white"
              : "bg-[#111111] text-white"
          }`}
        >
          {accepted ? "Accepted" : "Accept"}
        </span>
      </div>

      <div className="flex items-center justify-between px-1 text-[11px] text-[#66686e]">
        <span>4.9 ★ verified neighbour</span>
        <span>320 m away</span>
      </div>
    </div>
  );
}

function EarnPreview({ animate }: { animate: boolean }) {
  const [paid, setPaid] = useState(false);

  useEffect(() => {
    if (!animate) return;
    const t = setTimeout(() => setPaid(true), 320);
    return () => clearTimeout(t);
  }, [animate]);

  return (
    <div className="flex h-full flex-col justify-center gap-2">
      <div className="flex items-center justify-between rounded-[10px] border border-black/[0.08] bg-[#FAFAFA] px-3 py-2.5">
        <div className="flex items-center gap-2">
          <span
            className={`flex h-5 w-5 items-center justify-center rounded-full transition-colors duration-300 ${
              paid ? "bg-[#e81e1e] text-white" : "bg-black/10 text-transparent"
            }`}
          >
            <svg
              aria-hidden="true"
              width="11"
              height="11"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M20 6 9 17l-5-5" />
            </svg>
          </span>
          <span className="text-[12.5px] font-medium text-[#141416]">
            Payment received
          </span>
        </div>

        <span
          className={`text-[13px] font-bold text-[#141416] transition-opacity duration-300 ${
            paid ? "opacity-100" : "opacity-35"
          }`}
        >
          +₹598
        </span>
      </div>

      <div className="flex items-center justify-between rounded-[9px] border border-black/[0.06] bg-white px-3 py-2 text-[11.5px] text-[#66686e]">
        <span>Item status</span>
        <span className="font-medium text-[#141416]">Returned safely</span>
      </div>
    </div>
  );
}

const STEPS_BY_MODE: Record<FlowMode, StepConfig[]> = {
  borrow: [
    {
      label: "Step 1",
      title: "Find it",
      description: "Search for what you need nearby.",
      preview: (animate) => <SearchPreview animate={animate} />,
    },
    {
      label: "Step 2",
      title: "Request it",
      description: "Pick your dates and send a request.",
      preview: (animate) => <CalendarPreview animate={animate} />,
    },
    {
      label: "Step 3",
      title: "Use and return",
      description: "Collect it, enjoy it, give it back.",
      preview: (animate) => <ChecklistPreview animate={animate} />,
    },
  ],
  lend: [
    {
      label: "Step 1",
      title: "List it",
      description: "Add a photo and set your price.",
      preview: (animate) => <ListPreview animate={animate} />,
    },
    {
      label: "Step 2",
      title: "Accept",
      description: "Choose who gets to borrow it.",
      preview: (animate) => <AcceptPreview animate={animate} />,
    },
    {
      label: "Step 3",
      title: "Earn",
      description: "Hand it over, get paid, get it back.",
      preview: (animate) => <EarnPreview animate={animate} />,
    },
  ],
};

function StepColumn({
  step,
  showMobileLine,
}: {
  step: StepConfig;
  showMobileLine: boolean;
}) {
  const [inView, setInView] = useState(false);
  const previewRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = previewRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.35, rootMargin: "0px 0px -80px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="relative flex flex-col pl-8 md:items-center md:pl-0 md:text-center">
      {/* Mobile vertical dashed timeline segment */}
      {showMobileLine && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-3 -bottom-8 left-[5px] border-l border-dashed border-black/20 md:hidden"
        />
      )}

      {/* Mobile solid red dot */}
      <span
        aria-hidden="true"
        className="absolute top-1.5 left-0 h-3 w-3 rounded-full bg-[#e81e1e] ring-4 ring-[#FAFAFA] md:hidden"
      />

      {/* Small white UI preview with thin grey border */}
      <div
        ref={previewRef}
        className="h-[168px] w-full max-w-[340px] rounded-[16px] border border-black/10 bg-white p-4 text-left"
      >
        {step.preview(inView)}
      </div>

      {/* Desktop solid red dot on the dashed horizontal line */}
      <div className="relative z-10 my-4 hidden items-center justify-center md:flex">
        <span
          aria-hidden="true"
          className="h-3.5 w-3.5 rounded-full bg-[#e81e1e] ring-4 ring-[#FAFAFA]"
        />
      </div>

      {/* Step Label, Title & One-Line Text */}
      <div className="mt-3.5 md:mt-0">
        <span className="block text-[12px] font-semibold uppercase tracking-[0.06em] text-[#e81e1e]">
          {step.label}
        </span>
        <h3 className="mt-1 text-[20px] font-semibold tracking-[-0.02em] text-[#141416]">
          {step.title}
        </h3>
        <p className="mt-1 text-[14.5px] font-normal text-[#5c5d63]">
          {step.description}
        </p>
      </div>
    </div>
  );
}

export function HowItWorks() {
  const [mode, setMode] = useState<FlowMode>("borrow");
  const steps = STEPS_BY_MODE[mode];

  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="relative z-10 w-full scroll-mt-24 bg-[#FAFAFA] px-8 py-9 md:py-14"
    >
      <div className="mx-auto max-w-[1440px]">
        {/* Section Heading & Flat Toggle */}
        <div className="flex flex-col items-center text-center">
          <h2
            id="how-it-works-heading"
            className="font-[family-name:var(--font-bricolage)] text-[30px] font-extrabold leading-[1.08] tracking-[-0.04em] text-[#141416] md:text-[44px]"
          >
            Three steps. That&apos;s it<span className="text-[#e81e1e]">.</span>
          </h2>

          <div
            role="tablist"
            aria-label="Choose how you want to use Keeraya"
            className="mt-5 inline-flex items-center rounded-full border border-black/10 bg-[#F0F0F2] p-1"
          >
            {(
              [
                { id: "borrow", label: "I want to borrow" },
                { id: "lend", label: "I want to lend" },
              ] as const
            ).map((tab) => {
              const isActive = mode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setMode(tab.id)}
                  className={`cursor-pointer rounded-full px-5 py-2 text-[13.5px] font-medium tracking-[-0.01em] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111] ${
                    isActive
                      ? "bg-[#111111] text-white hover:bg-[#2A2A2A]"
                      : "bg-transparent text-[#5c5d63] hover:text-[#141416]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 3 Open Columns Joined by Straight Dashed Line + Solid Red Dots (Desktop) & Vertical Timeline (Mobile) */}
        <div className="relative mt-8">
          {/* Desktop horizontal dashed line connecting the 3 red dots */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[191px] right-[16.6667%] left-[16.6667%] hidden border-t border-dashed border-black/20 md:block"
          />

          <div className="grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-10">
            {steps.map((step, index) => (
              <StepColumn
                key={`${mode}-${step.label}`}
                step={step}
                showMobileLine={index < steps.length - 1}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
