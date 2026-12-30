"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";

interface DateRangePickerProps {
  dateFrom?: string;
  dateTo?: string;
  onChange: (from?: string, to?: string) => void;
}

const WEEKDAYS = ["M", "T", "W", "T", "F", "S", "S"];
const MONTHS_SHORT = [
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
const MONTHS_FULL = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function formatShortDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  return `${d} ${MONTHS_SHORT[m - 1]}`;
}

function toIsoDate(year: number, monthIndex: number, day: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function DateRangePicker({
  dateFrom,
  dateTo,
  onChange,
}: DateRangePickerProps) {
  const [open, setOpen] = useState(false);
  const [draftStart, setDraftStart] = useState<string | undefined>(dateFrom);
  const [draftEnd, setDraftEnd] = useState<string | undefined>(dateTo);

  const initialAnchor = useMemo(() => {
    if (dateFrom) {
      const [y, m] = dateFrom.split("-").map(Number);
      if (y && m) return { year: y, month: m - 1 };
    }
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  }, [dateFrom]);

  const [viewYear, setViewYear] = useState(initialAnchor.year);
  const [viewMonth, setViewMonth] = useState(initialAnchor.month);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const calendarDays = useMemo(() => {
    const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();
    const leadingBlanks = (firstDayOfMonth + 6) % 7; // Monday start
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: (number | null)[] = [];
    for (let i = 0; i < leadingBlanks; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    return cells;
  }, [viewYear, viewMonth]);

  const handleToggleOpen = () => {
    if (!open) {
      setDraftStart(dateFrom);
      setDraftEnd(dateTo);
      if (dateFrom) {
        const [y, m] = dateFrom.split("-").map(Number);
        if (y && m) {
          setViewYear(y);
          setViewMonth(m - 1);
        }
      }
    }
    setOpen((prev) => !prev);
  };

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleDayClick = (day: number) => {
    const clicked = toIsoDate(viewYear, viewMonth, day);
    if (!draftStart || (draftStart && draftEnd)) {
      setDraftStart(clicked);
      setDraftEnd(undefined);
      return;
    }

    if (clicked < draftStart) {
      setDraftStart(clicked);
      setDraftEnd(draftStart);
      onChange(clicked, draftStart);
      setOpen(false);
    } else {
      setDraftEnd(clicked);
      onChange(draftStart, clicked);
      setOpen(false);
    }
  };

  const hasSelection = Boolean(dateFrom);
  const label = dateFrom
    ? dateTo && dateTo !== dateFrom
      ? `${formatShortDate(dateFrom)} – ${formatShortDate(dateTo)}`
      : formatShortDate(dateFrom)
    : "Pick dates";

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label="Pick rental dates"
        onClick={handleToggleOpen}
        className={`flex h-12 cursor-pointer items-center gap-2 whitespace-nowrap rounded-[14px] border px-4 text-[13.5px] font-medium tracking-[-0.01em] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111] ${
          hasSelection
            ? "border-[#111111] bg-[#111111] text-white hover:bg-[#2a2a2a]"
            : "border-black/15 bg-white text-[#141416] hover:border-black/30 hover:bg-[#f4f4f5]"
        }`}
      >
        <svg
          aria-hidden="true"
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={hasSelection ? "text-[#e81e1e]" : "text-[#5c5d63]"}
        >
          <rect x="3" y="4" width="18" height="18" rx="2" />
          <path d="M16 2v4M8 2v4M3 10h18" />
        </svg>
        <span>{label}</span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Choose date range"
          className="absolute right-0 left-0 z-40 mt-2 w-[300px] rounded-[18px] border border-black/12 bg-white p-4 shadow-[0_14px_34px_rgba(15,23,42,0.12)] sm:left-auto sm:right-0"
        >
          <div className="flex items-center justify-between">
            <button
              type="button"
              aria-label="Previous month"
              onClick={handlePrevMonth}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[10px] border border-black/10 bg-white text-[#141416] transition-colors hover:bg-[#f4f4f5] focus-visible:outline-2 focus-visible:outline-[#111111]"
            >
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
              >
                <path d="m15 18-6-6 6-6" />
              </svg>
            </button>

            <span className="text-[13.5px] font-semibold tracking-[-0.01em] text-[#141416]">
              {MONTHS_FULL[viewMonth]} {viewYear}
            </span>

            <button
              type="button"
              aria-label="Next month"
              onClick={handleNextMonth}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[10px] border border-black/10 bg-white text-[#141416] transition-colors hover:bg-[#f4f4f5] focus-visible:outline-2 focus-visible:outline-[#111111]"
            >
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
              >
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
          </div>

          <div className="mt-3 grid grid-cols-7 gap-1 text-center text-[11px] font-medium text-[#76787e]">
            {WEEKDAYS.map((day, idx) => (
              <span key={idx} className="py-1">
                {day}
              </span>
            ))}
          </div>

          <div className="mt-1 grid grid-cols-7 gap-1">
            {calendarDays.map((day, idx) => {
              if (!day) {
                return <span key={`blank-${idx}`} className="h-8" />;
              }
              const iso = toIsoDate(viewYear, viewMonth, day);
              const isStart = draftStart === iso;
              const isEnd = draftEnd === iso;
              const isInRange =
                Boolean(draftStart && draftEnd) &&
                iso > draftStart! &&
                iso < draftEnd!;

              return (
                <button
                  key={iso}
                  type="button"
                  onClick={() => handleDayClick(day)}
                  aria-label={`${day} ${MONTHS_FULL[viewMonth]} ${viewYear}`}
                  aria-pressed={isStart || isEnd}
                  className={`flex h-8 cursor-pointer items-center justify-center rounded-[8px] text-[12.5px] font-medium transition-colors duration-100 focus-visible:outline-2 focus-visible:outline-[#111111] ${
                    isStart || isEnd
                      ? "bg-[#111111] text-white"
                      : isInRange
                        ? "bg-[#e81e1e]/12 text-[#141416]"
                        : "text-[#141416] hover:bg-[#f4f4f5]"
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-black/[0.08] pt-3">
            <button
              type="button"
              onClick={() => {
                setDraftStart(undefined);
                setDraftEnd(undefined);
                onChange(undefined, undefined);
                setOpen(false);
              }}
              className="cursor-pointer rounded text-[12.5px] font-medium text-[#e81e1e] transition-colors hover:text-[#b3261e] focus-visible:outline-2 focus-visible:outline-[#111111]"
            >
              Clear dates
            </button>

            {draftStart && !draftEnd ? (
              <button
                type="button"
                onClick={() => {
                  onChange(draftStart, draftStart);
                  setOpen(false);
                }}
                className="cursor-pointer rounded-[8px] bg-[#111111] px-3 py-1.5 text-[12px] font-medium text-white transition-colors hover:bg-[#2a2a2a] focus-visible:outline-2 focus-visible:outline-[#111111]"
              >
                Use 1 day
              </button>
            ) : (
              <span className="text-[11.5px] text-[#76787e]">
                Select start &amp; end
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
