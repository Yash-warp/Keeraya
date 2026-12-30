"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatDistance } from "@/lib/format";
import type { ItemCardDTO, ItemCondition, ListingCategory } from "@/lib/types";
import {
  ITEM_CATEGORIES,
  ITEM_CONDITIONS,
  PRESET_ITEM_IMAGES,
} from "@/lib/validation";

interface ListItemFormProps {
  initialItem?: ItemCardDTO | null;
  defaultCategory?: string;
  defaultRate?: number;
  defaultNeighborhood?: string;
  ownerFirstName: string;
}

export function ListItemForm({
  initialItem,
  defaultCategory,
  defaultRate,
  defaultNeighborhood = "Pune",
  ownerFirstName,
}: ListItemFormProps) {
  const router = useRouter();
  const isEdit = Boolean(initialItem);

  const validInitialCat = ITEM_CATEGORIES.includes(
    (initialItem?.category ?? defaultCategory ?? "") as ListingCategory
  )
    ? ((initialItem?.category ?? defaultCategory) as ListingCategory)
    : "Cameras";

  const [name, setName] = useState(initialItem?.name ?? "");
  const [category, setCategory] = useState<ListingCategory>(validInitialCat);
  const [condition, setCondition] = useState<ItemCondition>(
    initialItem?.condition ?? "Good"
  );
  const [pricePerDay, setPricePerDay] = useState<string>(
    String(initialItem?.pricePerDay ?? defaultRate ?? 199)
  );
  const [deposit, setDeposit] = useState<string>(
    String(initialItem?.deposit ?? 500)
  );
  const [distanceMeters, setDistanceMeters] = useState<string>(
    String(initialItem?.distanceMeters ?? 350)
  );
  const [locationLabel, setLocationLabel] = useState(
    initialItem?.locationLabel ?? defaultNeighborhood
  );
  const [description, setDescription] = useState(
    initialItem?.description ?? ""
  );
  const [rules, setRules] = useState(initialItem?.rules ?? "");
  const [imageUrl, setImageUrl] = useState(
    initialItem?.image ?? PRESET_ITEM_IMAGES[0].url
  );
  const [isAvailable, setIsAvailable] = useState(
    initialItem?.isAvailable ?? true
  );
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState<{
    kind: "error" | "success";
    text: string;
  } | null>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setNotice(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("bucket", "item-images");

      const res = await fetch("/api/uploads", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice({
          kind: "error",
          text:
            data.error ||
            "Image upload failed. You can also pick a preset photo below.",
        });
        return;
      }
      setImageUrl(data.url);
    } catch {
      setNotice({
        kind: "error",
        text: "Could not upload image. Try again or pick a preset photo.",
      });
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    setSubmitting(true);

    try {
      const endpoint = isEdit ? `/api/items/${initialItem!.id}` : "/api/items";
      const method = isEdit ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          category,
          condition,
          price_per_day: Number(pricePerDay),
          deposit: Number(deposit),
          distance_meters: Number(distanceMeters) || 350,
          location_label: locationLabel.trim(),
          description: description.trim(),
          rules: rules.trim(),
          image_url: imageUrl.trim(),
          is_available: isAvailable,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        const firstFieldErr = data.fieldErrors
          ? Object.values(data.fieldErrors).flat()[0]
          : null;
        setNotice({
          kind: "error",
          text: String(firstFieldErr || data.error || "Could not save listing."),
        });
        return;
      }

      const savedItem = data.item as ItemCardDTO;
      router.push(`/items/${encodeURIComponent(savedItem.slug || savedItem.id)}`);
      router.refresh();
    } catch {
      setNotice({
        kind: "error",
        text: "Network error while saving your listing.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto grid max-w-[1240px] grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
      {/* Left: Form */}
      <div className="rounded-[24px] border border-black/10 bg-white p-6 sm:p-8 lg:col-span-8">
        <h1 className="font-[family-name:var(--font-bricolage)] text-[30px] font-extrabold leading-[1.08] tracking-[-0.04em] text-[#141416] sm:text-[40px]">
          {isEdit ? "Edit listing" : "List your item"}
          <span className="text-[#e81e1e]">.</span>
        </h1>
        <p className="mt-2 text-[14px] text-[#5c5d63]">
          Add a clear photo, set your daily price &amp; deposit, and start
          earning from neighbours.
        </p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-5">
          {/* Photo Upload + Presets */}
          <div>
            <label className="block text-[13px] font-medium text-[#141416]">
              Item photo
            </label>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-[12px] border border-black/15 bg-[#FAFAFA] px-4 py-2.5 text-[13px] font-medium text-[#141416] transition-colors hover:bg-[#EFEFF2]">
                <span>{uploading ? "Uploading…" : "Upload photo"}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileUpload}
                  className="hidden"
                  disabled={uploading}
                />
              </label>
              <span className="text-[12px] text-[#76787e]">
                JPG, PNG, or WebP (max 5 MB) — or pick a starter photo:
              </span>
            </div>

            <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-8">
              {PRESET_ITEM_IMAGES.map((preset) => {
                const active = imageUrl === preset.url;
                return (
                  <button
                    key={preset.url}
                    type="button"
                    onClick={() => setImageUrl(preset.url)}
                    className={`overflow-hidden rounded-xl border-2 transition-all ${
                      active
                        ? "border-[#e81e1e] ring-2 ring-[#e81e1e]/20"
                        : "border-transparent opacity-75 hover:opacity-100"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={preset.url}
                      alt={preset.label}
                      className="aspect-square w-full object-cover"
                    />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                htmlFor="item-name"
                className="block text-[13px] font-medium text-[#141416]"
              >
                Item name
              </label>
              <input
                id="item-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Fujifilm X-T5 Camera"
                className="mt-1.5 h-11 w-full rounded-[12px] border border-black/15 bg-white px-3.5 text-[14px] text-[#141416] placeholder:text-[#8c8e95] focus:border-[#111111] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="item-category"
                className="block text-[13px] font-medium text-[#141416]"
              >
                Category
              </label>
              <select
                id="item-category"
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as ListingCategory)
                }
                className="mt-1.5 h-11 w-full rounded-[12px] border border-black/15 bg-white px-3 text-[14px] text-[#141416] focus:border-[#111111] focus:outline-none"
              >
                {ITEM_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="item-condition"
                className="block text-[13px] font-medium text-[#141416]"
              >
                Condition
              </label>
              <select
                id="item-condition"
                value={condition}
                onChange={(e) =>
                  setCondition(e.target.value as ItemCondition)
                }
                className="mt-1.5 h-11 w-full rounded-[12px] border border-black/15 bg-white px-3 text-[14px] text-[#141416] focus:border-[#111111] focus:outline-none"
              >
                {ITEM_CONDITIONS.map((cond) => (
                  <option key={cond} value={cond}>
                    {cond}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="item-price"
                className="block text-[13px] font-medium text-[#141416]"
              >
                Price per day (₹)
              </label>
              <input
                id="item-price"
                type="number"
                min={10}
                max={50000}
                required
                value={pricePerDay}
                onChange={(e) => setPricePerDay(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-[12px] border border-black/15 bg-white px-3.5 text-[14px] text-[#141416] focus:border-[#111111] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="item-deposit"
                className="block text-[13px] font-medium text-[#141416]"
              >
                Refundable deposit (₹)
              </label>
              <input
                id="item-deposit"
                type="number"
                min={0}
                max={200000}
                required
                value={deposit}
                onChange={(e) => setDeposit(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-[12px] border border-black/15 bg-white px-3.5 text-[14px] text-[#141416] focus:border-[#111111] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="item-location"
                className="block text-[13px] font-medium text-[#141416]"
              >
                Area / Neighborhood
              </label>
              <input
                id="item-location"
                type="text"
                required
                value={locationLabel}
                onChange={(e) => setLocationLabel(e.target.value)}
                placeholder="e.g. Kothrud, Pune"
                className="mt-1.5 h-11 w-full rounded-[12px] border border-black/15 bg-white px-3.5 text-[14px] text-[#141416] focus:border-[#111111] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="item-distance"
                className="block text-[13px] font-medium text-[#141416]"
              >
                Approx. walking radius (meters)
              </label>
              <input
                id="item-distance"
                type="number"
                min={50}
                max={25000}
                value={distanceMeters}
                onChange={(e) => setDistanceMeters(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-[12px] border border-black/15 bg-white px-3.5 text-[14px] text-[#141416] focus:border-[#111111] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="item-description"
              className="block text-[13px] font-medium text-[#141416]"
            >
              Description
            </label>
            <textarea
              id="item-description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What's included? Any accessories, cables, or tips for borrowers?"
              className="mt-1.5 w-full rounded-[12px] border border-black/15 bg-white px-3.5 py-2.5 text-[14px] text-[#141416] placeholder:text-[#8c8e95] focus:border-[#111111] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="item-rules"
              className="block text-[13px] font-medium text-[#141416]"
            >
              Borrowing rules (optional)
            </label>
            <input
              id="item-rules"
              type="text"
              value={rules}
              onChange={(e) => setRules(e.target.value)}
              placeholder="e.g. Bring your own SD card, return charged."
              className="mt-1.5 h-11 w-full rounded-[12px] border border-black/15 bg-white px-3.5 text-[14px] text-[#141416] placeholder:text-[#8c8e95] focus:border-[#111111] focus:outline-none"
            />
          </div>

          {isEdit && (
            <label className="flex cursor-pointer items-center gap-2.5 text-[13.5px] font-medium text-[#141416]">
              <input
                type="checkbox"
                checked={isAvailable}
                onChange={(e) => setIsAvailable(e.target.checked)}
                className="h-4 w-4 accent-[#e81e1e]"
              />
              <span>Visible &amp; available to borrow</span>
            </label>
          )}

          {notice && (
            <p
              role="status"
              className={`rounded-[12px] border px-3.5 py-2.5 text-[12.5px] ${
                notice.kind === "error"
                  ? "border-[#e81e1e]/30 bg-[#FFF5F5] text-[#b91c1c]"
                  : "border-[#156f42]/25 bg-[#E8F8F0] text-[#156f42]"
              }`}
            >
              {notice.text}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={submitting || uploading}
              className="inline-flex h-12 cursor-pointer items-center justify-center rounded-[14px] bg-[#111111] px-8 text-[14.5px] font-medium text-white transition-colors hover:bg-[#2a2a2a] disabled:opacity-60"
            >
              {submitting
                ? "Saving…"
                : isEdit
                  ? "Save changes"
                  : "Publish listing"}
            </button>
            <Link
              href={isEdit ? `/items/${initialItem!.id}` : "/dashboard"}
              className="inline-flex h-12 items-center justify-center rounded-[14px] border border-black/15 bg-white px-6 text-[14px] font-medium text-[#4b4c52] hover:bg-[#F3F3F5]"
            >
              Cancel
            </Link>
          </div>
        </form>
      </div>

      {/* Right: Live Card Preview */}
      <div className="lg:col-span-4">
        <div className="sticky top-28">
          <p className="mb-3 text-[12px] font-semibold uppercase tracking-[0.08em] text-[#76787e]">
            Live card preview
          </p>
          <article className="relative aspect-[4/5] w-full max-w-[340px] overflow-hidden rounded-[24px] bg-[#1c1c20] shadow-[0_14px_34px_rgba(0,0,0,0.22)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imageUrl}
              alt="Listing preview"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4">
              <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/45 px-3 py-1 text-[11.5px] font-medium text-white backdrop-blur-md">
                {formatDistance(Number(distanceMeters) || 350)}
              </span>
            </div>
            <div className="absolute inset-x-0 bottom-0 flex flex-col justify-end bg-gradient-to-t from-black/90 via-black/60 to-transparent px-4 pt-20 pb-4">
              <h3 className="truncate text-[17px] font-semibold text-white">
                {name.trim() || "Your item name"}
              </h3>
              <div className="mt-1 flex items-center justify-between text-[12px] text-white/80">
                <span>by {ownerFirstName}</span>
                <span className="font-medium text-white">★ 5.0</span>
              </div>
              <div className="mt-3 flex items-end justify-between">
                <div>
                  <div className="text-[16px] font-bold text-white">
                    ₹{Number(pricePerDay) || 0}
                    <span className="text-[12px] font-normal text-white/75">
                      /day
                    </span>
                  </div>
                  <div className="mt-1 text-[11px] text-white/65">
                    Deposit ₹{(Number(deposit) || 0).toLocaleString("en-IN")}
                  </div>
                </div>
                <span className="rounded-full bg-white px-3.5 py-1.5 text-[12px] font-semibold text-[#111111]">
                  Request
                </span>
              </div>
            </div>
          </article>
        </div>
      </div>
    </div>
  );
}
