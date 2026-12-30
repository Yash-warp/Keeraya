"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BROWSE_CATEGORIES,
  CONDITION_OPTIONS,
  type BrowseCategorySlug,
  type ItemCondition,
} from "@/data/items";
import {
  buildLoginHref,
  saveCustomListedItem,
  useAuth,
  type CustomListedItem,
} from "@/lib/auth";

const PHOTO_BY_CATEGORY: Record<BrowseCategorySlug, string> = {
  cameras: "/items/camera.jpg",
  tools: "/items/drill.jpg",
  cycles: "/items/cycle.jpg",
  gaming: "/items/controller.jpg",
  books: "/items/books.jpg",
  "lab-gear": "/items/labcoat.jpg",
  speakers: "/items/speaker.jpg",
  camping: "/items/tent.jpg",
};

export function ListClient() {
  const router = useRouter();
  const { isLoggedIn } = useAuth();

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<BrowseCategorySlug>("cameras");
  const [price, setPrice] = useState("199");
  const [deposit, setDeposit] = useState("1000");
  const [condition, setCondition] = useState<ItemCondition>("Like new");
  const [owner, setOwner] = useState("Yash");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoggedIn) {
      router.replace(buildLoginHref("/list"));
    }
  }, [isLoggedIn, router]);

  if (!isLoggedIn) {
    return (
      <section className="mx-auto w-full max-w-[1440px] px-8 pt-28 pb-14 md:pt-32 md:pb-16">
        <div className="mx-auto max-w-[560px] rounded-[24px] border border-black/10 bg-white p-8 text-center">
          <p className="text-[14.5px] text-[#5c5d63]">
            Redirecting to log in...
          </p>
        </div>
      </section>
    );
  }

  const handlePublish = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    const parsedPrice = Number(price);
    const parsedDeposit = Number(deposit);

    if (!trimmedTitle) {
      setError("Please add an item title.");
      return;
    }
    if (Number.isNaN(parsedPrice) || parsedPrice <= 0) {
      setError("Please enter a valid daily price.");
      return;
    }
    if (Number.isNaN(parsedDeposit) || parsedDeposit < 0) {
      setError("Please enter a valid deposit amount.");
      return;
    }

    const id = `listed-${Date.now()}`;
    const newItem: CustomListedItem = {
      id,
      title: trimmedTitle,
      category,
      price: Math.round(parsedPrice),
      deposit: Math.round(parsedDeposit),
      rating: 5.0,
      owner: owner.trim() || "You",
      condition,
      distance: 0.25,
      photo: PHOTO_BY_CATEGORY[category],
      alt: `${trimmedTitle} listed by ${owner.trim() || "You"}`,
      availableDates: [{ from: "2026-11-01", to: "2027-06-30" }],
      createdAt: new Date().toISOString(),
    };

    saveCustomListedItem(newItem);
    router.push(`/items/${id}?published=1`);
  };

  return (
    <section className="mx-auto w-full max-w-[1440px] px-8 pt-28 pb-14 md:pt-32 md:pb-16">
      <div className="mx-auto max-w-[620px]">
        <Link
          href="/browse"
          className="inline-flex items-center gap-2 rounded-md py-1 text-[13.5px] font-medium tracking-[-0.01em] text-[#5c5d63] transition-colors hover:text-[#111111] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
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
            <path d="M19 12H5" />
            <path d="m12 19-7-7 7-7" />
          </svg>
          <span>Back to browse</span>
        </Link>

        <div className="mt-5 rounded-[24px] border border-black/10 bg-white p-7 sm:p-9">
          <h1 className="font-[family-name:var(--font-bricolage)] text-[32px] font-extrabold leading-[1.08] tracking-[-0.04em] text-[#141416] sm:text-[40px]">
            List an item<span className="text-[#e81e1e]">.</span>
          </h1>
          <p className="mt-2 text-[14.5px] text-[#5c5d63]">
            Share something sitting on your shelf and earn when a neighbour
            borrows it.
          </p>

          <form onSubmit={handlePublish} className="mt-7 space-y-5">
            <div>
              <label
                htmlFor="list-title"
                className="block text-[13px] font-medium text-[#141416]"
              >
                Item title
              </label>
              <input
                id="list-title"
                type="text"
                placeholder="e.g. Sony Alpha Mirrorless Kit"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (error) setError(null);
                }}
                className="mt-1.5 h-11 w-full rounded-[12px] border border-black/15 bg-white px-3.5 text-[14px] text-[#141416] placeholder:text-[#8c8e95] focus:border-[#111111] focus:outline-none focus-visible:outline-2 focus-visible:outline-[#111111]"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="list-category"
                  className="block text-[13px] font-medium text-[#141416]"
                >
                  Category
                </label>
                <select
                  id="list-category"
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as BrowseCategorySlug)
                  }
                  className="mt-1.5 h-11 w-full rounded-[12px] border border-black/15 bg-white px-3.5 text-[14px] text-[#141416] focus:border-[#111111] focus:outline-none focus-visible:outline-2 focus-visible:outline-[#111111]"
                >
                  {BROWSE_CATEGORIES.map((cat) => (
                    <option key={cat.slug} value={cat.slug}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="list-condition"
                  className="block text-[13px] font-medium text-[#141416]"
                >
                  Condition
                </label>
                <select
                  id="list-condition"
                  value={condition}
                  onChange={(e) =>
                    setCondition(e.target.value as ItemCondition)
                  }
                  className="mt-1.5 h-11 w-full rounded-[12px] border border-black/15 bg-white px-3.5 text-[14px] text-[#141416] focus:border-[#111111] focus:outline-none focus-visible:outline-2 focus-visible:outline-[#111111]"
                >
                  {CONDITION_OPTIONS.map((cond) => (
                    <option key={cond} value={cond}>
                      {cond}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="list-price"
                  className="block text-[13px] font-medium text-[#141416]"
                >
                  Price per day (₹)
                </label>
                <input
                  id="list-price"
                  type="number"
                  min={1}
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-[12px] border border-black/15 bg-white px-3.5 text-[14px] text-[#141416] focus:border-[#111111] focus:outline-none focus-visible:outline-2 focus-visible:outline-[#111111]"
                />
              </div>

              <div>
                <label
                  htmlFor="list-deposit"
                  className="block text-[13px] font-medium text-[#141416]"
                >
                  Refundable deposit (₹)
                </label>
                <input
                  id="list-deposit"
                  type="number"
                  min={0}
                  value={deposit}
                  onChange={(e) => setDeposit(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-[12px] border border-black/15 bg-white px-3.5 text-[14px] text-[#141416] focus:border-[#111111] focus:outline-none focus-visible:outline-2 focus-visible:outline-[#111111]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="list-owner"
                className="block text-[13px] font-medium text-[#141416]"
              >
                Your first name
              </label>
              <input
                id="list-owner"
                type="text"
                value={owner}
                onChange={(e) => setOwner(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-[12px] border border-black/15 bg-white px-3.5 text-[14px] text-[#141416] focus:border-[#111111] focus:outline-none focus-visible:outline-2 focus-visible:outline-[#111111]"
              />
            </div>

            {error && (
              <p role="alert" className="text-[13px] font-medium text-[#e81e1e]">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="flex h-12 w-full cursor-pointer items-center justify-center rounded-[14px] bg-[#111111] px-6 text-[14.5px] font-medium text-white transition-colors duration-150 hover:bg-[#2a2a2a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
            >
              Publish listing
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
