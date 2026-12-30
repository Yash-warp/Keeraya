"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { calculateRentalDays, formatINR, formatShortDate } from "@/lib/format";
import type { ItemCardDTO, ReviewRecord } from "@/lib/types";

interface ItemDetailClientProps {
  item: ItemCardDTO;
  reviews: ReviewRecord[];
  source: "supabase" | "fallback";
  currentUserId: string | null;
  initialLiked: boolean;
}

function getTodayISO(offsetDays = 0): string {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return date.toISOString().slice(0, 10);
}

export function ItemDetailClient({
  item,
  reviews,
  source,
  currentUserId,
  initialLiked,
}: ItemDetailClientProps) {
  const router = useRouter();
  const isOwner = Boolean(currentUserId && item.ownerId === currentUserId);

  const [startDate, setStartDate] = useState(getTodayISO(1));
  const [endDate, setEndDate] = useState(getTodayISO(2));
  const [message, setMessage] = useState("");
  const [liked, setLiked] = useState(initialLiked);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [feedback, setFeedback] = useState<{
    kind: "error" | "success";
    text: string;
  } | null>(null);

  const days = useMemo(
    () => Math.max(0, calculateRentalDays(startDate, endDate)),
    [startDate, endDate]
  );
  const rentalTotal = days * item.pricePerDay;

  const handleToggleSave = async () => {
    const optimistic = !liked;
    setLiked(optimistic);
    try {
      const res = await fetch("/api/saved", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId: item.id }),
      });
      if (res.status === 401) {
        setLiked(!optimistic);
        router.push(`/login?next=${encodeURIComponent(`/items/${item.slug || item.id}`)}`);
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setLiked(!optimistic);
        setFeedback({
          kind: "error",
          text: data.error || "Could not update saved items.",
        });
        return;
      }
      setLiked(Boolean(data.saved));
    } catch {
      setLiked(!optimistic);
    }
  };

  const handleRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (!currentUserId) {
      router.push(
        `/login?next=${encodeURIComponent(`/items/${item.slug || item.id}`)}`
      );
      return;
    }

    if (source === "fallback") {
      setFeedback({
        kind: "error",
        text: "Run supabase/migrations/0001_initial_schema.sql and supabase/seed.sql in Supabase first to enable live bookings.",
      });
      return;
    }

    if (days < 1) {
      setFeedback({
        kind: "error",
        text: "Return date must be on or after the pickup date.",
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          item_id: item.id,
          start_date: startDate,
          end_date: endDate,
          message: message.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({
          kind: "error",
          text: data.error || "Could not send request.",
        });
        return;
      }

      setFeedback({
        kind: "success",
        text: `Request sent! Booking code: ${data.request.booking_code}. View it in your Dashboard.`,
      });
      setMessage("");
    } catch {
      setFeedback({ kind: "error", text: "Network error. Please try again." });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Delete this listing permanently?")) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/items/${item.id}`, { method: "DELETE" });
      if (res.ok) {
        router.push("/dashboard?tab=listings");
        router.refresh();
      } else {
        const data = await res.json();
        setFeedback({
          kind: "error",
          text: data.error || "Could not delete listing.",
        });
      }
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1280px]">
      <Link
        href="/items"
        className="inline-flex items-center gap-2 text-[13.5px] font-medium text-[#5c5d63] transition-colors hover:text-[#141416]"
      >
        <svg
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M19 12H5" />
          <path d="m12 19-7-7 7-7" />
        </svg>
        <span>Back to browse</span>
      </Link>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
        {/* Left: Photo + Details + Reviews */}
        <div className="lg:col-span-7">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[24px] border border-black/10 bg-[#1c1c20] sm:aspect-[16/11]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.image}
              alt={item.alt}
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/50 px-3 py-1 text-[12px] font-medium text-white backdrop-blur-md">
                {item.category} · {item.condition}
              </span>
              <button
                type="button"
                onClick={handleToggleSave}
                aria-label={liked ? "Remove from saved" : "Save item"}
                aria-pressed={liked}
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/50 text-white backdrop-blur-md transition-colors hover:bg-black/70"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill={liked ? "#e81e1e" : "none"}
                  stroke={liked ? "#e81e1e" : "currentColor"}
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                </svg>
              </button>
            </div>
          </div>

          <div className="mt-6 rounded-[24px] border border-black/10 bg-white p-6 sm:p-7">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="font-[family-name:var(--font-bricolage)] text-[28px] font-extrabold leading-[1.08] tracking-[-0.035em] text-[#141416] sm:text-[36px]">
                  {item.name}
                </h1>
                <p className="mt-2 flex flex-wrap items-center gap-2 text-[13.5px] text-[#5c5d63]">
                  <span>{item.locationLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span>{item.distance} away</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 font-medium text-[#141416]">
                    <svg
                      width="13"
                      height="13"
                      viewBox="0 0 24 24"
                      fill="#e81e1e"
                      aria-hidden="true"
                    >
                      <path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                    </svg>
                    {item.rating.toFixed(1)}
                    <span className="text-[#76787e]">
                      ({item.ratingCount})
                    </span>
                  </span>
                </p>
              </div>

              <div className="flex items-center gap-2.5 rounded-2xl border border-black/[0.08] bg-[#FAFAFA] px-3.5 py-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#111111] text-[13px] font-bold text-white">
                  {item.ownerFirstName.charAt(0).toUpperCase()}
                </span>
                <div>
                  <div className="text-[13px] font-semibold text-[#141416]">
                    {item.ownerFirstName}
                  </div>
                  <div className="text-[11px] font-medium text-[#156f42]">
                    Verified neighbour
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 border-t border-black/[0.08] pt-5">
              <h2 className="text-[13px] font-semibold uppercase tracking-[0.06em] text-[#76787e]">
                About this item
              </h2>
              <p className="mt-2 text-[14.5px] leading-[1.6] text-[#3a3b40]">
                {item.description ||
                  `${item.name} available to borrow from ${item.ownerFirstName}.`}
              </p>
            </div>

            {item.rules && (
              <div className="mt-5 rounded-2xl border border-black/[0.07] bg-[#FAFAFA] p-4">
                <h3 className="text-[12.5px] font-semibold uppercase tracking-[0.06em] text-[#76787e]">
                  Owner rules
                </h3>
                <p className="mt-1 text-[13.5px] leading-[1.5] text-[#4b4c52]">
                  {item.rules}
                </p>
              </div>
            )}
          </div>

          {/* Reviews */}
          <div className="mt-6 rounded-[24px] border border-black/10 bg-white p-6 sm:p-7">
            <h2 className="font-[family-name:var(--font-bricolage)] text-[22px] font-bold tracking-[-0.03em] text-[#141416]">
              Reviews ({reviews.length})
            </h2>
            {reviews.length === 0 ? (
              <p className="mt-3 text-[13.5px] text-[#66686e]">
                No written reviews yet. Completed rentals let both sides leave a
                two-way rating.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {reviews.map((review) => (
                  <div
                    key={review.id}
                    className="rounded-2xl border border-black/[0.07] bg-[#FAFAFA] p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[13.5px] font-semibold text-[#141416]">
                        {review.reviewer?.first_name || "Neighbour"}
                      </span>
                      <span className="text-[12px] font-semibold text-[#e81e1e]">
                        {"★".repeat(review.rating)}
                        {"☆".repeat(Math.max(0, 5 - review.rating))}
                      </span>
                    </div>
                    {review.comment && (
                      <p className="mt-1.5 text-[13.5px] text-[#4b4c52]">
                        {review.comment}
                      </p>
                    )}
                    <span className="mt-1.5 block text-[11px] text-[#8c8e95]">
                      {formatShortDate(review.created_at)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Sticky Booking Request Card */}
        <div className="lg:col-span-5">
          <div className="sticky top-28 rounded-[24px] border border-black/10 bg-white p-6 shadow-sm sm:p-7">
            <div className="flex items-end justify-between border-b border-black/[0.08] pb-5">
              <div>
                <div className="font-[family-name:var(--font-bricolage)] text-[34px] font-extrabold leading-none tracking-[-0.03em] text-[#141416]">
                  {formatINR(item.pricePerDay)}
                  <span className="ml-1 font-sans text-[14px] font-normal text-[#66686e]">
                    / day
                  </span>
                </div>
                <p className="mt-1.5 text-[13px] text-[#5c5d63]">
                  Refundable deposit: <strong>{formatINR(item.deposit)}</strong>
                </p>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-[11.5px] font-semibold ${
                  item.isAvailable
                    ? "bg-[#E8F8F0] text-[#156f42]"
                    : "bg-[#FFF0F0] text-[#b91c1c]"
                }`}
              >
                {item.isAvailable ? "Available" : "Unavailable"}
              </span>
            </div>

            {isOwner ? (
              <div className="mt-6 space-y-3">
                <p className="rounded-xl border border-black/10 bg-[#FAFAFA] px-4 py-3 text-[13.5px] text-[#4b4c52]">
                  This is your listing. Manage incoming requests and handover
                  photos from your dashboard.
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <Link
                    href={`/list?edit=${encodeURIComponent(item.id)}`}
                    className="flex h-11 items-center justify-center rounded-[14px] bg-[#111111] text-[13.5px] font-medium text-white transition-colors hover:bg-[#2a2a2a]"
                  >
                    Edit listing
                  </Link>
                  <button
                    type="button"
                    disabled={deleting}
                    onClick={handleDelete}
                    className="flex h-11 cursor-pointer items-center justify-center rounded-[14px] border border-[#e81e1e]/30 bg-[#FFF5F5] text-[13.5px] font-medium text-[#b91c1c] transition-colors hover:bg-[#FFE5E5] disabled:opacity-60"
                  >
                    {deleting ? "Deleting…" : "Delete"}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleRequestSubmit} className="mt-6 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="req-start"
                      className="block text-[12px] font-semibold uppercase tracking-[0.05em] text-[#76787e]"
                    >
                      Pickup
                    </label>
                    <input
                      id="req-start"
                      type="date"
                      min={getTodayISO(0)}
                      value={startDate}
                      onChange={(e) => {
                        const val = e.target.value;
                        setStartDate(val);
                        if (endDate < val) setEndDate(val);
                      }}
                      className="mt-1.5 h-11 w-full rounded-[12px] border border-black/15 bg-white px-3 text-[13.5px] text-[#141416] focus:border-[#111111] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="req-end"
                      className="block text-[12px] font-semibold uppercase tracking-[0.05em] text-[#76787e]"
                    >
                      Return
                    </label>
                    <input
                      id="req-end"
                      type="date"
                      min={startDate}
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-[12px] border border-black/15 bg-white px-3 text-[13.5px] text-[#141416] focus:border-[#111111] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="req-message"
                    className="block text-[12px] font-semibold uppercase tracking-[0.05em] text-[#76787e]"
                  >
                    Message to {item.ownerFirstName} (optional)
                  </label>
                  <textarea
                    id="req-message"
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share your pickup time or what you'll use it for…"
                    className="mt-1.5 w-full rounded-[12px] border border-black/15 bg-white px-3.5 py-2.5 text-[13.5px] text-[#141416] placeholder:text-[#8c8e95] focus:border-[#111111] focus:outline-none"
                  />
                </div>

                {/* Price Breakdown */}
                <div className="space-y-2 rounded-2xl border border-black/[0.08] bg-[#FAFAFA] p-4 text-[13.5px]">
                  <div className="flex justify-between text-[#4b4c52]">
                    <span>
                      {formatINR(item.pricePerDay)} × {days}{" "}
                      {days === 1 ? "day" : "days"}
                    </span>
                    <span className="font-medium text-[#141416]">
                      {formatINR(rentalTotal)}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#4b4c52]">
                    <span>Refundable deposit (agreed upfront)</span>
                    <span className="font-medium text-[#141416]">
                      {formatINR(item.deposit)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-black/10 pt-2 text-[14.5px] font-bold text-[#141416]">
                    <span>Total handover</span>
                    <span>{formatINR(rentalTotal + item.deposit)}</span>
                  </div>
                </div>

                {feedback && (
                  <p
                    role="status"
                    className={`rounded-[12px] border px-3.5 py-2.5 text-[12.5px] ${
                      feedback.kind === "error"
                        ? "border-[#e81e1e]/30 bg-[#FFF5F5] text-[#b91c1c]"
                        : "border-[#156f42]/25 bg-[#E8F8F0] text-[#156f42]"
                    }`}
                  >
                    {feedback.text}{" "}
                    {feedback.kind === "success" && (
                      <Link
                        href="/dashboard"
                        className="font-semibold underline underline-offset-2"
                      >
                        Go to dashboard
                      </Link>
                    )}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting || !item.isAvailable}
                  className="flex h-12 w-full cursor-pointer items-center justify-center rounded-[14px] bg-[#e81e1e] text-[14.5px] font-semibold text-white transition-colors hover:bg-[#c81818] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting
                    ? "Sending request…"
                    : currentUserId
                      ? "Request to borrow"
                      : "Log in to request"}
                </button>
                <p className="text-center text-[11.5px] text-[#76787e]">
                  No payment charged online. Pay &amp; take handover photos when
                  you meet.
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
