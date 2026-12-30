"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { formatINR, formatShortDate } from "@/lib/format";
import type {
  ItemCardDTO,
  RentalRequestRecord,
  RentalStatus,
  SafeUser,
} from "@/lib/types";
import { ItemCard } from "./ItemCard";

type TabId = "outgoing" | "incoming" | "listings" | "saved" | "profile";

const STATUS_BADGE: Record<RentalStatus, string> = {
  pending: "bg-[#FFF8DE] text-[#855c00] border-[#F2E2B0]",
  accepted: "bg-[#EAF4FF] text-[#11509e] border-[#CAE0FA]",
  rejected: "bg-[#FFF0F0] text-[#b91c1c] border-[#F6CDD6]",
  cancelled: "bg-[#F3F3F5] text-[#5c5d63] border-black/10",
  picked_up: "bg-[#F2EEFF] text-[#5428c7] border-[#DDD3FA]",
  returned: "bg-[#E8F8F0] text-[#156f42] border-[#C9EBDA]",
  completed: "bg-[#E8F8F0] text-[#156f42] border-[#C9EBDA]",
};

export function DashboardClient({ initialUser }: { initialUser: SafeUser }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialTab = (searchParams.get("tab") as TabId) || "outgoing";

  const [tab, setTab] = useState<TabId>(
    ["outgoing", "incoming", "listings", "saved", "profile"].includes(initialTab)
      ? initialTab
      : "outgoing"
  );
  const [user, setUser] = useState<SafeUser>(initialUser);
  const [outgoing, setOutgoing] = useState<RentalRequestRecord[]>([]);
  const [incoming, setIncoming] = useState<RentalRequestRecord[]>([]);
  const [listings, setListings] = useState<ItemCardDTO[]>([]);
  const [savedItems, setSavedItems] = useState<ItemCardDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState<{
    kind: "error" | "success";
    text: string;
  } | null>(null);

  // Review modal state
  const [reviewRental, setReviewRental] = useState<RentalRequestRecord | null>(
    null
  );
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  // Profile form state
  const [fullName, setFullName] = useState(initialUser.fullName);
  const [phone, setPhone] = useState(initialUser.phone ?? "");
  const [neighborhood, setNeighborhood] = useState(initialUser.neighborhood);
  const [savingProfile, setSavingProfile] = useState(false);

  const loadAll = useCallback(async () => {
    try {
      const [reqRes, myItemsRes, savedRes] = await Promise.all([
        fetch("/api/requests"),
        fetch("/api/items?mine=true"),
        fetch("/api/saved"),
      ]);

      if (reqRes.ok) {
        const data = await reqRes.json();
        setOutgoing(data.outgoing ?? []);
        setIncoming(data.incoming ?? []);
      }
      if (myItemsRes.ok) {
        const data = await myItemsRes.json();
        setListings(data.items ?? []);
      }
      if (savedRes.ok) {
        const data = await savedRes.json();
        setSavedItems(data.items ?? []);
      }
    } catch {
      setBanner({
        kind: "error",
        text: "Could not load your dashboard data. Make sure Supabase tables are created.",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [reqRes, myItemsRes, savedRes] = await Promise.all([
          fetch("/api/requests"),
          fetch("/api/items?mine=true"),
          fetch("/api/saved"),
        ]);
        if (!active) return;

        if (reqRes.ok) {
          const data = await reqRes.json();
          if (active) {
            setOutgoing(data.outgoing ?? []);
            setIncoming(data.incoming ?? []);
          }
        }
        if (myItemsRes.ok) {
          const data = await myItemsRes.json();
          if (active) setListings(data.items ?? []);
        }
        if (savedRes.ok) {
          const data = await savedRes.json();
          if (active) setSavedItems(data.items ?? []);
        }
      } catch {
        if (active) {
          setBanner({
            kind: "error",
            text: "Could not load your dashboard data. Make sure Supabase tables are created.",
          });
        }
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const changeTab = (next: TabId) => {
    setTab(next);
    router.replace(next === "outgoing" ? "/dashboard" : `/dashboard?tab=${next}`, {
      scroll: false,
    });
  };

  const updateRequest = async (
    requestId: string,
    payload: {
      status?: RentalStatus;
      before_photo_url?: string;
      after_photo_url?: string;
    }
  ) => {
    setBanner(null);
    const res = await fetch(`/api/requests/${requestId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      setBanner({
        kind: "error",
        text: data.error || "Could not update booking.",
      });
      return;
    }
    setBanner({ kind: "success", text: "Booking updated." });
    await loadAll();
  };

  const handleHandoverUpload = async (
    requestId: string,
    slot: "before" | "after",
    file: File
  ) => {
    setBanner(null);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("bucket", "handover-photos");

    const uploadRes = await fetch("/api/uploads", {
      method: "POST",
      body: formData,
    });
    const uploadData = await uploadRes.json();
    if (!uploadRes.ok) {
      setBanner({
        kind: "error",
        text: uploadData.error || "Could not upload handover photo.",
      });
      return;
    }

    await updateRequest(
      requestId,
      slot === "before"
        ? { before_photo_url: uploadData.url }
        : { after_photo_url: uploadData.url }
    );
  };

  const handleToggleAvailability = async (item: ItemCardDTO) => {
    const res = await fetch(`/api/items/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_available: !item.isAvailable }),
    });
    if (res.ok) {
      setListings((prev) =>
        prev.map((entry) =>
          entry.id === item.id
            ? { ...entry, isAvailable: !item.isAvailable }
            : entry
        )
      );
    }
  };

  const handleDeleteItem = async (itemId: string) => {
    if (!confirm("Delete this listing permanently?")) return;
    const res = await fetch(`/api/items/${itemId}`, { method: "DELETE" });
    if (res.ok) {
      setListings((prev) => prev.filter((item) => item.id !== itemId));
      setBanner({ kind: "success", text: "Listing deleted." });
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewRental) return;
    setSubmittingReview(true);
    setBanner(null);

    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rental_id: reviewRental.id,
          rating: reviewRating,
          comment: reviewComment.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setBanner({
          kind: "error",
          text: data.error || "Could not submit review.",
        });
        return;
      }
      setReviewRental(null);
      setReviewComment("");
      setReviewRating(5);
      setBanner({ kind: "success", text: "Thanks for leaving a review!" });
      await loadAll();
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setBanner(null);

    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName.trim(),
          phone: phone.trim() || null,
          neighborhood: neighborhood.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setBanner({
          kind: "error",
          text: data.error || "Could not save profile.",
        });
        return;
      }
      setUser(data.profile);
      setBanner({ kind: "success", text: "Profile updated." });
      router.refresh();
    } finally {
      setSavingProfile(false);
    }
  };

  const estimatedEarnings = incoming
    .filter((r) => ["accepted", "picked_up", "returned", "completed"].includes(r.status))
    .reduce((sum, r) => sum + Number(r.total_rental_amount || 0), 0);

  const tabs: { id: TabId; label: string; count?: number }[] = [
    { id: "outgoing", label: "My requests", count: outgoing.length },
    { id: "incoming", label: "Incoming", count: incoming.length },
    { id: "listings", label: "My listings", count: listings.length },
    { id: "saved", label: "Saved", count: savedItems.length },
    { id: "profile", label: "Profile" },
  ];

  const renderRentalCard = (
    req: RentalRequestRecord,
    role: "borrower" | "owner"
  ) => {
    const canReview =
      (req.status === "returned" || req.status === "completed") &&
      !req.has_reviewed;

    return (
      <div
        key={req.id}
        className="rounded-[20px] border border-black/10 bg-white p-5"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-3.5">
            {req.item?.image_url && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={req.item.image_url}
                alt={req.item.name || "Item"}
                className="h-16 w-16 shrink-0 rounded-xl border border-black/10 object-cover"
              />
            )}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#76787e]">
                  {req.booking_code}
                </span>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${STATUS_BADGE[req.status]}`}
                >
                  {req.status.replace("_", " ")}
                </span>
              </div>
              <Link
                href={`/items/${req.item?.slug || req.item_id}`}
                className="mt-1 block truncate text-[16px] font-semibold text-[#141416] hover:text-[#e81e1e]"
              >
                {req.item?.name || "Listing"}
              </Link>
              <p className="mt-0.5 text-[13px] text-[#5c5d63]">
                {formatShortDate(req.start_date)} – {formatShortDate(req.end_date)}{" "}
                · {req.days} {req.days === 1 ? "day" : "days"}
              </p>
              <p className="mt-0.5 text-[12.5px] text-[#76787e]">
                {role === "owner"
                  ? `Borrower: ${req.borrower?.full_name || "Member"}`
                  : `Owner: ${req.owner?.first_name || req.item?.owner_display_name || "Neighbour"}`}
              </p>
              {req.message && (
                <p className="mt-2 rounded-lg bg-[#FAFAFA] px-3 py-1.5 text-[12.5px] text-[#4b4c52]">
                  &ldquo;{req.message}&rdquo;
                </p>
              )}
            </div>
          </div>

          <div className="shrink-0 text-left sm:text-right">
            <div className="text-[18px] font-bold text-[#141416]">
              {formatINR(req.total_rental_amount)}
            </div>
            <div className="text-[12px] text-[#76787e]">
              Deposit {formatINR(req.deposit_amount)}
            </div>
          </div>
        </div>

        {/* Handover Photos */}
        <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-black/[0.07] pt-4">
          {(["before", "after"] as const).map((slot) => {
            const url =
              slot === "before" ? req.before_photo_url : req.after_photo_url;
            return (
              <div key={slot} className="flex items-center gap-2">
                {url ? (
                  <a
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg border border-black/10 bg-[#FAFAFA] px-2.5 py-1.5 text-[12px] font-medium text-[#141416]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={url}
                      alt={`${slot} handover`}
                      className="h-6 w-6 rounded object-cover"
                    />
                    <span className="capitalize">{slot} photo</span>
                  </a>
                ) : (
                  <label className="cursor-pointer rounded-lg border border-dashed border-black/20 bg-[#FAFAFA] px-3 py-1.5 text-[12px] font-medium text-[#5c5d63] hover:border-black/40 hover:text-[#141416]">
                    + Upload {slot} photo
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleHandoverUpload(req.id, slot, file);
                      }}
                    />
                  </label>
                )}
              </div>
            );
          })}
        </div>

        {/* Action Buttons */}
        <div className="mt-4 flex flex-wrap gap-2">
          {role === "owner" && req.status === "pending" && (
            <>
              <button
                type="button"
                onClick={() => updateRequest(req.id, { status: "accepted" })}
                className="cursor-pointer rounded-full bg-[#111111] px-4 py-1.5 text-[12.5px] font-semibold text-white hover:bg-[#2a2a2a]"
              >
                Accept
              </button>
              <button
                type="button"
                onClick={() => updateRequest(req.id, { status: "rejected" })}
                className="cursor-pointer rounded-full border border-[#e81e1e]/30 bg-[#FFF5F5] px-4 py-1.5 text-[12.5px] font-semibold text-[#b91c1c] hover:bg-[#FFE5E5]"
              >
                Reject
              </button>
            </>
          )}

          {role === "owner" && req.status === "accepted" && (
            <button
              type="button"
              onClick={() => updateRequest(req.id, { status: "picked_up" })}
              className="cursor-pointer rounded-full bg-[#111111] px-4 py-1.5 text-[12.5px] font-semibold text-white hover:bg-[#2a2a2a]"
            >
              Mark picked up
            </button>
          )}

          {req.status === "picked_up" && (
            <button
              type="button"
              onClick={() => updateRequest(req.id, { status: "returned" })}
              className="cursor-pointer rounded-full bg-[#156f42] px-4 py-1.5 text-[12.5px] font-semibold text-white hover:bg-[#105734]"
            >
              Mark returned
            </button>
          )}

          {role === "owner" && req.status === "returned" && (
            <button
              type="button"
              onClick={() => updateRequest(req.id, { status: "completed" })}
              className="cursor-pointer rounded-full bg-[#111111] px-4 py-1.5 text-[12.5px] font-semibold text-white hover:bg-[#2a2a2a]"
            >
              Confirm &amp; complete
            </button>
          )}

          {role === "borrower" &&
            (req.status === "pending" || req.status === "accepted") && (
              <button
                type="button"
                onClick={() => updateRequest(req.id, { status: "cancelled" })}
                className="cursor-pointer rounded-full border border-black/15 bg-white px-4 py-1.5 text-[12.5px] font-medium text-[#5c5d63] hover:bg-[#F3F3F5]"
              >
                Cancel request
              </button>
            )}

          {canReview && (
            <button
              type="button"
              onClick={() => {
                setReviewRental(req);
                setReviewRating(5);
                setReviewComment("");
              }}
              className="cursor-pointer rounded-full bg-[#e81e1e] px-4 py-1.5 text-[12.5px] font-semibold text-white hover:bg-[#c81818]"
            >
              Leave review
            </button>
          )}

          {req.has_reviewed && (
            <span className="inline-flex items-center px-2 py-1 text-[12px] font-medium text-[#156f42]">
              ★ Reviewed
            </span>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="mx-auto max-w-[1280px]">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-[family-name:var(--font-bricolage)] text-[32px] font-extrabold leading-[1.08] tracking-[-0.04em] text-[#141416] sm:text-[42px]">
            Hi, {user.firstName}
            <span className="text-[#e81e1e]">.</span>
          </h1>
          <p className="mt-1.5 text-[14.5px] text-[#5c5d63]">
            {user.neighborhood} · ★ {user.ratingAvg.toFixed(1)} ({user.ratingCount}{" "}
            reviews)
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/items"
            className="inline-flex h-10 items-center rounded-full border border-black/15 bg-white px-5 text-[13px] font-medium text-[#141416] hover:bg-[#F3F3F5]"
          >
            Browse items
          </Link>
          <Link
            href="/list"
            className="inline-flex h-10 items-center rounded-full bg-[#111111] px-5 text-[13px] font-medium text-white hover:bg-[#2a2a2a]"
          >
            + List item
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="mt-7 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: "My requests", value: outgoing.length },
          {
            label: "Pending incoming",
            value: incoming.filter((r) => r.status === "pending").length,
          },
          { label: "Active listings", value: listings.filter((i) => i.isAvailable).length },
          { label: "Est. earnings", value: formatINR(estimatedEarnings) },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-[20px] border border-black/10 bg-white p-5"
          >
            <span className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#76787e]">
              {stat.label}
            </span>
            <div className="mt-2 font-[family-name:var(--font-bricolage)] text-[28px] font-extrabold leading-none text-[#141416]">
              {stat.value}
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="mt-7 flex items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {tabs.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => changeTab(t.id)}
              className={`shrink-0 cursor-pointer rounded-full border px-4 py-2 text-[13px] font-medium transition-colors ${
                active
                  ? "border-[#111111] bg-[#111111] text-white"
                  : "border-black/10 bg-white text-[#5c5d63] hover:border-black/25 hover:text-[#141416]"
              }`}
            >
              {t.label}
              {typeof t.count === "number" ? ` (${t.count})` : ""}
            </button>
          );
        })}
      </div>

      {banner && (
        <p
          role="status"
          className={`mt-5 rounded-[14px] border px-4 py-3 text-[13px] ${
            banner.kind === "error"
              ? "border-[#e81e1e]/30 bg-[#FFF5F5] text-[#b91c1c]"
              : "border-[#156f42]/25 bg-[#E8F8F0] text-[#156f42]"
          }`}
        >
          {banner.text}
        </p>
      )}

      {/* Tab Body */}
      <div className="mt-6">
        {loading && tab !== "profile" ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="h-32 animate-pulse rounded-[20px] bg-black/[0.06]"
              />
            ))}
          </div>
        ) : null}

        {!loading && tab === "outgoing" && (
          <div className="space-y-4">
            {outgoing.length > 0 ? (
              outgoing.map((req) => renderRentalCard(req, "borrower"))
            ) : (
              <div className="rounded-[24px] border border-black/10 bg-white p-12 text-center">
                <p className="text-[15px] font-medium text-[#141416]">
                  No borrow requests yet.
                </p>
                <Link
                  href="/items"
                  className="mt-4 inline-flex rounded-full bg-[#111111] px-5 py-2 text-[13.5px] font-medium text-white hover:bg-[#2a2a2a]"
                >
                  Browse items nearby
                </Link>
              </div>
            )}
          </div>
        )}

        {!loading && tab === "incoming" && (
          <div className="space-y-4">
            {incoming.length > 0 ? (
              incoming.map((req) => renderRentalCard(req, "owner"))
            ) : (
              <div className="rounded-[24px] border border-black/10 bg-white p-12 text-center">
                <p className="text-[15px] font-medium text-[#141416]">
                  No incoming requests yet.
                </p>
                <p className="mt-1 text-[13.5px] text-[#66686e]">
                  When neighbours request your items, they&apos;ll appear here.
                </p>
              </div>
            )}
          </div>
        )}

        {!loading && tab === "listings" && (
          <div>
            {listings.length > 0 ? (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {listings.map((item) => (
                  <div
                    key={item.id}
                    className="overflow-hidden rounded-[20px] border border-black/10 bg-white"
                  >
                    <Link href={`/items/${item.slug || item.id}`}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.image}
                        alt={item.alt}
                        className="aspect-[16/10] w-full object-cover"
                      />
                    </Link>
                    <div className="p-4">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="truncate text-[16px] font-semibold text-[#141416]">
                          {item.name}
                        </h3>
                        <span
                          className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            item.isAvailable
                              ? "bg-[#E8F8F0] text-[#156f42]"
                              : "bg-[#F3F3F5] text-[#5c5d63]"
                          }`}
                        >
                          {item.isAvailable ? "Live" : "Paused"}
                        </span>
                      </div>
                      <p className="mt-1 text-[13px] text-[#5c5d63]">
                        {formatINR(item.pricePerDay)}/day · Deposit{" "}
                        {formatINR(item.deposit)}
                      </p>
                      <div className="mt-4 flex flex-wrap gap-2">
                        <Link
                          href={`/list?edit=${encodeURIComponent(item.id)}`}
                          className="rounded-full bg-[#111111] px-3.5 py-1.5 text-[12px] font-medium text-white hover:bg-[#2a2a2a]"
                        >
                          Edit
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleToggleAvailability(item)}
                          className="cursor-pointer rounded-full border border-black/15 px-3.5 py-1.5 text-[12px] font-medium text-[#4b4c52] hover:bg-[#F3F3F5]"
                        >
                          {item.isAvailable ? "Pause" : "Make live"}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteItem(item.id)}
                          className="cursor-pointer rounded-full border border-[#e81e1e]/30 px-3.5 py-1.5 text-[12px] font-medium text-[#b91c1c] hover:bg-[#FFF5F5]"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-[24px] border border-black/10 bg-white p-12 text-center">
                <p className="text-[15px] font-medium text-[#141416]">
                  You haven&apos;t listed anything yet.
                </p>
                <Link
                  href="/list"
                  className="mt-4 inline-flex rounded-full bg-[#e81e1e] px-5 py-2 text-[13.5px] font-semibold text-white hover:bg-[#c81818]"
                >
                  List your first item
                </Link>
              </div>
            )}
          </div>
        )}

        {!loading && tab === "saved" && (
          <div>
            {savedItems.length > 0 ? (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {savedItems.map((item) => (
                  <ItemCard
                    key={item.id}
                    item={item}
                    initialLiked
                    onToggleSaved={(id, isSaved) => {
                      if (!isSaved) {
                        setSavedItems((prev) =>
                          prev.filter((entry) => entry.id !== id)
                        );
                      }
                    }}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-[24px] border border-black/10 bg-white p-12 text-center">
                <p className="text-[15px] font-medium text-[#141416]">
                  No saved items yet.
                </p>
                <Link
                  href="/items"
                  className="mt-4 inline-flex rounded-full bg-[#111111] px-5 py-2 text-[13.5px] font-medium text-white hover:bg-[#2a2a2a]"
                >
                  Explore items
                </Link>
              </div>
            )}
          </div>
        )}

        {tab === "profile" && (
          <form
            onSubmit={handleSaveProfile}
            className="max-w-[560px] space-y-4 rounded-[24px] border border-black/10 bg-white p-6 sm:p-8"
          >
            <h2 className="font-[family-name:var(--font-bricolage)] text-[24px] font-bold text-[#141416]">
              Profile settings
            </h2>
            <div>
              <label
                htmlFor="profile-email"
                className="block text-[13px] font-medium text-[#5c5d63]"
              >
                Email
              </label>
              <input
                id="profile-email"
                type="email"
                value={user.email ?? ""}
                disabled
                className="mt-1.5 h-11 w-full rounded-[12px] border border-black/10 bg-[#F3F3F5] px-3.5 text-[14px] text-[#76787e]"
              />
            </div>
            <div>
              <label
                htmlFor="profile-name"
                className="block text-[13px] font-medium text-[#141416]"
              >
                Full name
              </label>
              <input
                id="profile-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-[12px] border border-black/15 bg-white px-3.5 text-[14px] text-[#141416] focus:border-[#111111] focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="profile-phone"
                className="block text-[13px] font-medium text-[#141416]"
              >
                Phone number (optional)
              </label>
              <input
                id="profile-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="mt-1.5 h-11 w-full rounded-[12px] border border-black/15 bg-white px-3.5 text-[14px] text-[#141416] focus:border-[#111111] focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="profile-neighborhood"
                className="block text-[13px] font-medium text-[#141416]"
              >
                Neighborhood / Campus
              </label>
              <input
                id="profile-neighborhood"
                type="text"
                required
                value={neighborhood}
                onChange={(e) => setNeighborhood(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-[12px] border border-black/15 bg-white px-3.5 text-[14px] text-[#141416] focus:border-[#111111] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={savingProfile}
              className="flex h-11 cursor-pointer items-center justify-center rounded-[14px] bg-[#111111] px-6 text-[14px] font-medium text-white hover:bg-[#2a2a2a] disabled:opacity-60"
            >
              {savingProfile ? "Saving…" : "Save changes"}
            </button>
          </form>
        )}
      </div>

      {/* Review Modal */}
      {reviewRental && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
        >
          <form
            onSubmit={handleSubmitReview}
            className="w-full max-w-[440px] rounded-[24px] bg-white p-6 shadow-2xl"
          >
            <h2 className="font-[family-name:var(--font-bricolage)] text-[24px] font-bold text-[#141416]">
              Rate your experience
            </h2>
            <p className="mt-1 text-[13.5px] text-[#5c5d63]">
              Booking {reviewRental.booking_code} ·{" "}
              {reviewRental.item?.name || "Item"}
            </p>

            <div className="mt-5 flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setReviewRating(star)}
                  className={`cursor-pointer text-[28px] leading-none transition-transform hover:scale-110 ${
                    star <= reviewRating ? "text-[#e81e1e]" : "text-black/15"
                  }`}
                >
                  ★
                </button>
              ))}
            </div>

            <textarea
              rows={3}
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder="How was the handover and condition?"
              className="mt-4 w-full rounded-[12px] border border-black/15 px-3.5 py-2.5 text-[14px] text-[#141416] focus:border-[#111111] focus:outline-none"
            />

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReviewRental(null)}
                className="cursor-pointer rounded-full border border-black/15 px-5 py-2 text-[13px] font-medium text-[#4b4c52]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submittingReview}
                className="cursor-pointer rounded-full bg-[#111111] px-5 py-2 text-[13px] font-semibold text-white hover:bg-[#2a2a2a] disabled:opacity-60"
              >
                {submittingReview ? "Posting…" : "Post review"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
