"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ItemCardDTO } from "@/lib/types";

interface ItemCardProps {
  item: ItemCardDTO;
  initialLiked?: boolean;
  onToggleSaved?: (itemId: string, saved: boolean) => void;
}

export function ItemCard({
  item,
  initialLiked = false,
  onToggleSaved,
}: ItemCardProps) {
  const router = useRouter();
  const [liked, setLiked] = useState(initialLiked);
  const [saving, setSaving] = useState(false);

  const detailHref = `/items/${encodeURIComponent(item.slug || item.id)}`;

  const handleToggleLike = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (saving) return;

    setSaving(true);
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
        router.push(`/login?next=${encodeURIComponent(window.location.pathname)}`);
        return;
      }

      if (!res.ok) {
        setLiked(!optimistic);
        return;
      }

      const data = await res.json();
      setLiked(Boolean(data.saved));
      onToggleSaved?.(item.id, Boolean(data.saved));
    } catch {
      setLiked(!optimistic);
    } finally {
      setSaving(false);
    }
  };

  const handleRequestClick = () => {
    if (!isLoggedIn) {
      router.push(buildLoginHref(`/items/${item.id}`));
      return;
    }
    setRequested((prev) => !prev);
  };

  return (
    <article className="group relative aspect-[4/5] w-full overflow-hidden rounded-[24px] bg-[#1c1c20] shadow-[0_14px_34px_rgba(0,0,0,0.38)]">
      <Link
        href={detailHref}
        aria-label={`View ${item.name}`}
        className="absolute inset-0 z-0 block"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={item.image}
          alt={item.alt}
          draggable={false}
          className="h-full w-full select-none object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
        />
      </Link>

      {/* Top Row: Distance Pill & Heart Button */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center justify-between p-4">
        <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/45 px-3 py-1 text-[11.5px] font-medium tracking-[-0.005em] text-white backdrop-blur-md">
          <svg
            aria-hidden="true"
            width="11"
            height="11"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-white/80"
          >
            <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
            <circle cx="12" cy="10" r="3" />
          </svg>
          {item.distance}
        </span>

        <button
          type="button"
          aria-label={liked ? `Remove ${item.name} from saved` : `Save ${item.name}`}
          aria-pressed={liked}
          disabled={saving}
          onClick={handleToggleLike}
          className="pointer-events-auto flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/45 text-white backdrop-blur-md transition-colors duration-150 hover:bg-black/65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:opacity-60"
        >
          <svg
            aria-hidden="true"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill={liked ? "#e81e1e" : "none"}
            stroke={liked ? "#e81e1e" : "currentColor"}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
          </svg>
        </button>
      </div>

      {/* Bottom Dark Gradient Overlay */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex flex-col justify-end bg-gradient-to-t from-black/90 via-black/60 to-transparent px-4 pt-20 pb-4">
        <Link href={detailHref} className="pointer-events-auto">
          <h3 className="truncate text-[17px] font-semibold leading-tight tracking-[-0.02em] text-white">
            {item.name}
          </h3>
        </Link>

        <div className="mt-1 flex items-center justify-between gap-2 text-[12px] text-white/80">
          <span className="truncate">by {item.ownerFirstName}</span>
          <span className="inline-flex shrink-0 items-center gap-1 font-medium text-white">
            <svg
              aria-hidden="true"
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="#e81e1e"
            >
              <path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
            </svg>
            {item.rating.toFixed(1)}
          </span>
        </div>

        <div className="mt-3 flex items-end justify-between gap-2">
          <div className="min-w-0">
            <div className="text-[16px] font-bold leading-none tracking-[-0.015em] text-white">
              ₹{item.pricePerDay}
              <span className="text-[12px] font-normal text-white/75">
                /day
              </span>
            </div>
            <div className="mt-1 text-[11px] font-normal text-white/65">
              Deposit ₹{item.deposit.toLocaleString("en-IN")}
            </div>
          </div>

          <Link
            href={detailHref}
            className="pointer-events-auto shrink-0 cursor-pointer rounded-full bg-white px-3.5 py-1.5 text-[12px] font-semibold tracking-[-0.01em] text-[#111111] transition-colors duration-200 group-hover:bg-[#e81e1e] group-hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Request
          </Link>
        </div>
      </div>
    </article>
  );
}
