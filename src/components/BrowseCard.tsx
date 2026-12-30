"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { formatDistance, type BrowseItem } from "@/data/items";

interface BrowseCardProps {
  item: BrowseItem;
  onItemNavigate?: () => void;
}

export function BrowseCard({ item, onItemNavigate }: BrowseCardProps) {
  const [liked, setLiked] = useState(false);

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-[20px] border border-black/10 bg-white transition-colors duration-150 hover:border-black/25">
      {/* Tall 4:5 Photo-First Thumbnail */}
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#ededf0]">
        <Image
          src={item.photo}
          alt={item.alt}
          fill
          sizes="(max-width: 767px) 50vw, (max-width: 1279px) 28vw, 22vw"
          className="object-cover"
        />

        {/* Top Left: Distance Pill */}
        <span className="pointer-events-none relative z-10 m-3 inline-flex items-center gap-1 rounded-full bg-[#111111]/80 px-2.5 py-1 text-[11.5px] font-medium tracking-[-0.005em] text-white backdrop-blur-sm">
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
            className="text-white/85"
          >
            <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
            <circle cx="12" cy="10" r="3" />
          </svg>
          {formatDistance(item.distance)}
        </span>

        {/* Top Right: Heart Save Button (z-20 above card overlay link) */}
        <button
          type="button"
          aria-label={
            liked ? `Remove ${item.title} from saved` : `Save ${item.title}`
          }
          aria-pressed={liked}
          onClick={() => setLiked((prev) => !prev)}
          className="absolute top-3 right-3 z-20 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#111111]/75 text-white backdrop-blur-sm transition-colors duration-150 hover:bg-[#111111] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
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

      {/* Card Footer Metadata (Flat White Surface, Whole Card Links to /items/[id]) */}
      <div className="flex flex-1 flex-col justify-between p-3.5 sm:p-4">
        <div>
          <h2 className="truncate text-[15px] font-semibold leading-snug tracking-[-0.015em] text-[#141416] sm:text-[16px]">
            <Link
              href={`/items/${item.id}`}
              onClick={onItemNavigate}
              className="rounded-sm transition-colors duration-150 group-hover:text-[#e81e1e] after:absolute after:inset-0 after:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
            >
              {item.title}
            </Link>
          </h2>

          <div className="mt-1 flex items-center justify-between gap-2 text-[12px] text-[#5c5d63]">
            <span className="truncate">by {item.owner}</span>
            <span className="inline-flex shrink-0 items-center gap-1 font-medium text-[#141416]">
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
        </div>

        <div className="mt-3 flex items-baseline justify-between gap-2 border-t border-black/[0.06] pt-2.5">
          <div className="text-[15px] font-bold tracking-[-0.015em] text-[#141416] sm:text-[16px]">
            ₹{item.price}
            <span className="text-[12px] font-normal text-[#5c5d63]">/day</span>
          </div>
          <div className="truncate text-[11.5px] font-normal text-[#6b6d75]">
            Deposit ₹{item.deposit.toLocaleString("en-IN")}
          </div>
        </div>
      </div>
    </article>
  );
}

export function BrowseCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex flex-col overflow-hidden rounded-[20px] border border-black/10 bg-white"
    >
      <div className="aspect-[4/5] w-full animate-pulse bg-[#ececef] motion-reduce:animate-none" />
      <div className="p-3.5 sm:p-4">
        <div className="h-4 w-3/4 animate-pulse rounded bg-[#ececef] motion-reduce:animate-none" />
        <div className="mt-2 flex items-center justify-between">
          <div className="h-3 w-1/3 animate-pulse rounded bg-[#f1f1f4] motion-reduce:animate-none" />
          <div className="h-3 w-10 animate-pulse rounded bg-[#f1f1f4] motion-reduce:animate-none" />
        </div>
        <div className="mt-3 flex items-center justify-between border-t border-black/[0.06] pt-2.5">
          <div className="h-4 w-16 animate-pulse rounded bg-[#ececef] motion-reduce:animate-none" />
          <div className="h-3 w-20 animate-pulse rounded bg-[#f1f1f4] motion-reduce:animate-none" />
        </div>
      </div>
    </div>
  );
}
