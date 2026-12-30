"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  deleteMyItem,
  fetchMyItems,
  filterMyItemsByTab,
  getMyItemsSummary,
  toggleMyItemStatus,
  type ListingStatus,
  type MyItemsTab,
  type MyListingItem,
} from "@/data/my-items";

const VALID_TABS: MyItemsTab[] = ["active", "paused", "drafts"];

function parseTab(raw: string | null): MyItemsTab {
  if (raw && VALID_TABS.includes(raw as MyItemsTab)) {
    return raw as MyItemsTab;
  }
  return "active";
}

function StatusPill({ status }: { status: ListingStatus }) {
  if (status === "live") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-black/15 bg-[#FAFAFA] px-2.5 py-0.5 text-[11.5px] font-medium text-[#141416]">
        <span
          aria-hidden="true"
          className="h-1.5 w-1.5 rounded-full bg-[#16a34a]"
        />
        Live
      </span>
    );
  }
  if (status === "paused") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-black/15 bg-white px-2.5 py-0.5 text-[11.5px] font-medium text-[#5c5d63]">
        <span
          aria-hidden="true"
          className="h-1.5 w-1.5 rounded-full bg-[#9ca3af]"
        />
        Paused
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-black/20 bg-[#FAFAFA] px-2.5 py-0.5 text-[11.5px] font-medium text-[#6b6d75]">
      Draft
    </span>
  );
}

export function MyItemsClient() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const activeTab = parseTab(searchParams.get("tab"));

  const [items, setItems] = useState<MyListingItem[]>(() => fetchMyItems());
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MyListingItem | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const menuContainerRef = useRef<HTMLDivElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);

  const summary = useMemo(() => getMyItemsSummary(items), [items]);
  const visibleItems = useMemo(
    () => filterMyItemsByTab(items, activeTab),
    [items, activeTab]
  );

  // Sync tab selection to URL (?tab=...)
  const handleTabChange = (tab: MyItemsTab) => {
    setOpenMenuId(null);
    const params = new URLSearchParams(searchParams.toString());
    if (tab === "active") {
      params.delete("tab");
    } else {
      params.set("tab", tab);
    }
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  // Close row three-dot menus on Escape or click outside
  useEffect(() => {
    if (!openMenuId) return;
    const onMouseDown = (e: MouseEvent) => {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(e.target as Node)
      ) {
        setOpenMenuId(null);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenMenuId(null);
      }
    };
    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [openMenuId]);

  const closeDeleteDialog = useCallback(() => {
    setDeleteTarget(null);
    setDeleteError(null);
    requestAnimationFrame(() => {
      lastTriggerRef.current?.focus();
    });
  }, []);

  // Focus trap + Escape handling inside Delete Confirmation Dialog
  useEffect(() => {
    if (!deleteTarget) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const dialogEl = dialogRef.current;
    const getFocusable = () => {
      if (!dialogEl) return [];
      return Array.from(
        dialogEl.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      );
    };

    requestAnimationFrame(() => {
      const focusables = getFocusable();
      focusables[0]?.focus();
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeDeleteDialog();
        return;
      }
      if (e.key === "Tab") {
        const focusables = getFocusable();
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey) {
          if (document.activeElement === first || !dialogEl?.contains(document.activeElement)) {
            e.preventDefault();
            last.focus();
          }
        } else if (
          document.activeElement === last ||
          !dialogEl?.contains(document.activeElement)
        ) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [deleteTarget, closeDeleteDialog]);

  const handleTogglePause = (id: string) => {
    setOpenMenuId(null);
    setItems((prev) => toggleMyItemStatus(prev, id));
  };

  const handleOpenDelete = (
    item: MyListingItem,
    triggerEl: HTMLElement | null
  ) => {
    lastTriggerRef.current = triggerEl;
    setOpenMenuId(null);
    setDeleteError(null);
    setDeleteTarget(item);
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    const result = deleteMyItem(items, deleteTarget.id);
    if (result.blockedReason) {
      setDeleteError(result.blockedReason);
      return;
    }
    setItems(result.items);
    closeDeleteDialog();
  };

  const tabs: { key: MyItemsTab; label: string; count: number }[] = [
    { key: "active", label: "Active", count: summary.activeCount },
    { key: "paused", label: "Paused", count: summary.pausedCount },
    { key: "drafts", label: "Drafts", count: summary.draftsCount },
  ];

  const emptyTabCopy: Record<MyItemsTab, string> = {
    active: "No active items.",
    paused: "No paused items.",
    drafts: "No drafts.",
  };

  return (
    <section className="mx-auto w-full max-w-[1440px] px-8 pt-28 pb-12 md:pt-32 md:pb-14">
      {/* HEADER */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-[family-name:var(--font-bricolage)] text-[34px] font-extrabold leading-[1.08] tracking-[-0.04em] text-[#141416] md:text-[44px]">
            My items<span className="text-[#e81e1e]">.</span>
          </h1>
          <p className="mt-2 text-[14.5px] font-normal tracking-[-0.01em] text-[#5c5d63] sm:text-[15.5px]">
            {summary.totalCount} {summary.totalCount === 1 ? "item" : "items"}
          </p>
        </div>

        <Link
          href="/list"
          className="inline-flex h-11 w-fit shrink-0 items-center justify-center rounded-[14px] bg-[#111111] px-6 text-[14px] font-medium tracking-[-0.01em] text-white transition-colors duration-150 hover:bg-[#2a2a2a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
        >
          List an item
        </Link>
      </div>

      {/* NEEDS ATTENTION STRIP */}
      {summary.pendingRequests > 0 && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-[16px] border border-[#e81e1e]/35 bg-white px-5 py-3.5">
          <div className="flex items-center gap-2.5 text-[14px] font-medium text-[#141416]">
            <span
              aria-hidden="true"
              className="h-2 w-2 shrink-0 rounded-full bg-[#e81e1e]"
            />
            <span>
              {summary.pendingRequests}{" "}
              {summary.pendingRequests === 1 ? "request" : "requests"} waiting
            </span>
          </div>
          <Link
            href="/requests"
            className="text-[13.5px] font-medium text-[#e81e1e] underline decoration-[#e81e1e]/40 underline-offset-4 transition-colors duration-150 hover:text-[#b3261e] hover:decoration-[#b3261e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
          >
            View requests
          </Link>
        </div>
      )}

      {/* SUMMARY STATS (3 small blocks, no earnings) */}
      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-[16px] border border-black/10 bg-white px-5 py-4">
          <p className="text-[12.5px] font-medium text-[#6b6d75]">
            Active listings
          </p>
          <p className="mt-1 font-[family-name:var(--font-bricolage)] text-[28px] font-extrabold leading-none tracking-[-0.03em] text-[#141416]">
            {summary.activeCount}
          </p>
        </div>

        <div className="rounded-[16px] border border-black/10 bg-white px-5 py-4">
          <p className="text-[12.5px] font-medium text-[#6b6d75]">
            Pending requests
          </p>
          <p className="mt-1 font-[family-name:var(--font-bricolage)] text-[28px] font-extrabold leading-none tracking-[-0.03em] text-[#141416]">
            {summary.pendingRequests}
          </p>
        </div>

        <div className="rounded-[16px] border border-black/10 bg-white px-5 py-4">
          <p className="text-[12.5px] font-medium text-[#6b6d75]">
            Rental days this month
          </p>
          <p className="mt-1 font-[family-name:var(--font-bricolage)] text-[28px] font-extrabold leading-none tracking-[-0.03em] text-[#141416]">
            {summary.rentalDaysThisMonth}
          </p>
        </div>
      </div>

      {/* BODY: EMPTY CATALOG OR TABS + ITEM ROWS */}
      {items.length === 0 ? (
        <div className="mt-8 rounded-[16px] border border-black/10 bg-white px-6 py-16 text-center">
          <h2 className="font-[family-name:var(--font-bricolage)] text-[24px] font-extrabold tracking-[-0.03em] text-[#141416] sm:text-[28px]">
            You haven&apos;t listed anything yet
            <span className="text-[#e81e1e]">.</span>
          </h2>
          <p className="mt-2 text-[14px] text-[#5c5d63]">
            List something neighbours nearby might need for a day or weekend.
          </p>
          <Link
            href="/list"
            className="mt-6 inline-flex h-11 items-center justify-center rounded-[14px] bg-[#111111] px-6 text-[14px] font-medium text-white transition-colors duration-150 hover:bg-[#2a2a2a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
          >
            List an item
          </Link>
        </div>
      ) : (
        <div className="mt-8">
          {/* TABS */}
          <div
            role="tablist"
            aria-label="Filter items by status"
            className="flex items-center gap-6 border-b border-black/10"
          >
            {tabs.map((tab) => {
              const selected = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  role="tab"
                  type="button"
                  aria-selected={selected}
                  onClick={() => handleTabChange(tab.key)}
                  className={`relative -mb-px flex cursor-pointer items-center gap-2 border-b-2 pb-3 text-[14.5px] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111] ${
                    selected
                      ? "border-[#e81e1e] font-semibold text-[#141416]"
                      : "border-transparent font-medium text-[#6b6d75] hover:text-[#141416]"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11.5px] ${
                      selected
                        ? "bg-[#111111] text-white"
                        : "bg-[#ececef] text-[#5c5d63]"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* TAB PANEL */}
          <div role="tabpanel" className="mt-6 space-y-3">
            {visibleItems.length === 0 ? (
              <div className="rounded-[16px] border border-black/10 bg-white px-6 py-12 text-center">
                <p className="text-[15px] font-medium text-[#5c5d63]">
                  {emptyTabCopy[activeTab]}
                </p>
              </div>
            ) : (
              visibleItems.map((item) => {
                const menuOpen = openMenuId === item.id;
                const toggleLabel =
                  item.status === "live"
                    ? "Pause"
                    : item.status === "paused"
                      ? "Resume"
                      : null;

                return (
                  <article
                    key={item.id}
                    className="relative rounded-[16px] border border-black/10 bg-white p-4 transition-colors duration-150 hover:border-black/20 sm:p-5"
                  >
                    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                      {/* Left & Middle: Square 96px Photo + Details */}
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                        <div className="flex items-start justify-between gap-3">
                          <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-[12px] bg-[#ececef]">
                            <Image
                              src={item.photo}
                              alt={item.alt}
                              fill
                              sizes="96px"
                              className="object-cover"
                            />
                          </div>

                          {/* Mobile Three-Dot Menu Button */}
                          <div
                            ref={
                              menuOpen
                                ? (el) => {
                                    menuContainerRef.current = el;
                                  }
                                : undefined
                            }
                            className="relative md:hidden"
                          >
                            <button
                              type="button"
                              aria-label={`Actions for ${item.title}`}
                              aria-haspopup="menu"
                              aria-expanded={menuOpen}
                              onClick={() =>
                                setOpenMenuId(menuOpen ? null : item.id)
                              }
                              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-[10px] border border-black/12 bg-white text-[#141416] transition-colors duration-150 hover:bg-[#f4f4f6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
                            >
                              <svg
                                aria-hidden="true"
                                width="16"
                                height="16"
                                viewBox="0 0 24 24"
                                fill="currentColor"
                              >
                                <circle cx="12" cy="5" r="1.8" />
                                <circle cx="12" cy="12" r="1.8" />
                                <circle cx="12" cy="19" r="1.8" />
                              </svg>
                            </button>

                            {menuOpen && (
                              <div
                                role="menu"
                                aria-label={`${item.title} actions`}
                                className="absolute top-full right-0 z-30 mt-1.5 w-44 rounded-[12px] border border-black/15 bg-white py-1.5"
                              >
                                <Link
                                  role="menuitem"
                                  href={`/list?edit=${item.id}`}
                                  onClick={() => setOpenMenuId(null)}
                                  className="block px-4 py-2 text-[13.5px] font-medium text-[#141416] transition-colors hover:bg-[#f4f4f6]"
                                >
                                  Edit
                                </Link>
                                {toggleLabel && (
                                  <button
                                    role="menuitem"
                                    type="button"
                                    onClick={() => handleTogglePause(item.id)}
                                    className="block w-full cursor-pointer px-4 py-2 text-left text-[13.5px] font-medium text-[#141416] transition-colors hover:bg-[#f4f4f6]"
                                  >
                                    {toggleLabel}
                                  </button>
                                )}
                                <Link
                                  role="menuitem"
                                  href={`/items/${item.id}`}
                                  onClick={() => setOpenMenuId(null)}
                                  className="block px-4 py-2 text-[13.5px] font-medium text-[#141416] transition-colors hover:bg-[#f4f4f6]"
                                >
                                  View
                                </Link>
                                <div className="my-1 border-t border-black/10" />
                                <button
                                  role="menuitem"
                                  type="button"
                                  onClick={(e) =>
                                    handleOpenDelete(item, e.currentTarget)
                                  }
                                  className="block w-full cursor-pointer px-4 py-2 text-left text-[13.5px] font-medium text-[#e81e1e] transition-colors hover:bg-[#f4f4f6]"
                                >
                                  Delete
                                </button>
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <h2 className="truncate text-[17px] font-semibold tracking-[-0.015em] text-[#141416]">
                              {item.title}
                            </h2>
                            <StatusPill status={item.status} />
                          </div>

                          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13.5px] text-[#5c5d63]">
                            <span className="font-semibold text-[#141416]">
                              ₹{item.price}/day
                            </span>
                            <span>
                              Deposit ₹{item.deposit.toLocaleString("en-IN")}
                            </span>
                            <span>
                              {item.nextBookingDate
                                ? `Next booking: ${item.nextBookingDate}`
                                : "No upcoming bookings"}
                            </span>
                            <span>
                              {item.pendingRequests}{" "}
                              {item.pendingRequests === 1
                                ? "request"
                                : "requests"}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Desktop Actions: Edit, Pause/Resume, View, Three-Dot (Delete) */}
                      <div className="hidden shrink-0 items-center gap-2 md:flex">
                        <Link
                          href={`/list?edit=${item.id}`}
                          className="inline-flex h-9 items-center justify-center rounded-[10px] border border-black/15 bg-white px-3.5 text-[13px] font-medium text-[#141416] transition-colors duration-150 hover:border-black/30 hover:bg-[#f4f4f6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
                        >
                          Edit
                        </Link>

                        {toggleLabel && (
                          <button
                            type="button"
                            onClick={() => handleTogglePause(item.id)}
                            className="inline-flex h-9 cursor-pointer items-center justify-center rounded-[10px] border border-black/15 bg-white px-3.5 text-[13px] font-medium text-[#141416] transition-colors duration-150 hover:border-black/30 hover:bg-[#f4f4f6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
                          >
                            {toggleLabel}
                          </button>
                        )}

                        <Link
                          href={`/items/${item.id}`}
                          className="inline-flex h-9 items-center justify-center rounded-[10px] border border-black/15 bg-white px-3.5 text-[13px] font-medium text-[#141416] transition-colors duration-150 hover:border-black/30 hover:bg-[#f4f4f6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
                        >
                          View
                        </Link>

                        <div
                          ref={
                            menuOpen
                              ? (el) => {
                                  menuContainerRef.current = el;
                                }
                              : undefined
                          }
                          className="relative"
                        >
                          <button
                            type="button"
                            aria-label={`More actions for ${item.title}`}
                            aria-haspopup="menu"
                            aria-expanded={menuOpen}
                            onClick={() =>
                              setOpenMenuId(menuOpen ? null : item.id)
                            }
                            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-[10px] border border-black/15 bg-white text-[#141416] transition-colors duration-150 hover:border-black/30 hover:bg-[#f4f4f6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
                          >
                            <svg
                              aria-hidden="true"
                              width="16"
                              height="16"
                              viewBox="0 0 24 24"
                              fill="currentColor"
                            >
                              <circle cx="12" cy="5" r="1.8" />
                              <circle cx="12" cy="12" r="1.8" />
                              <circle cx="12" cy="19" r="1.8" />
                            </svg>
                          </button>

                          {menuOpen && (
                            <div
                              role="menu"
                              aria-label={`${item.title} menu`}
                              className="absolute top-full right-0 z-30 mt-1.5 w-36 rounded-[12px] border border-black/15 bg-white py-1.5"
                            >
                              <button
                                role="menuitem"
                                type="button"
                                onClick={(e) =>
                                  handleOpenDelete(item, e.currentTarget)
                                }
                                className="block w-full cursor-pointer px-4 py-2 text-left text-[13.5px] font-medium text-[#e81e1e] transition-colors duration-150 hover:bg-[#f4f4f6] focus-visible:bg-[#f4f4f6] focus-visible:outline-none"
                              >
                                Delete
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION DIALOG (Focus Trapped) */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            aria-hidden="true"
            onClick={closeDeleteDialog}
            className="fixed inset-0 bg-black/45"
          />

          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-dialog-title"
            aria-describedby="delete-dialog-desc"
            className="relative z-10 w-full max-w-[420px] rounded-[20px] border border-black/12 bg-white p-6"
          >
            <h2
              id="delete-dialog-title"
              className="font-[family-name:var(--font-bricolage)] text-[22px] font-extrabold tracking-[-0.03em] text-[#141416]"
            >
              Delete this item?
            </h2>
            <p
              id="delete-dialog-desc"
              className="mt-2 text-[14px] leading-[1.5] text-[#5c5d63]"
            >
              This can&apos;t be undone.
            </p>

            {(deleteTarget.hasActiveBooking || deleteError) && (
              <p
                role="alert"
                className="mt-4 rounded-[12px] border border-[#e81e1e]/35 bg-[#e81e1e]/6 px-3.5 py-2.5 text-[13px] font-medium text-[#b3261e]"
              >
                {deleteError ??
                  `Blocked: "${deleteTarget.title}" has an active booking (${deleteTarget.nextBookingDate}) and cannot be deleted yet.`}
              </p>
            )}

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={closeDeleteDialog}
                className="h-10 cursor-pointer rounded-[12px] border border-black/15 bg-white px-4 text-[13.5px] font-medium text-[#141416] transition-colors duration-150 hover:border-black/30 hover:bg-[#f4f4f6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleteTarget.hasActiveBooking}
                aria-disabled={deleteTarget.hasActiveBooking}
                onClick={handleConfirmDelete}
                className={`h-10 rounded-[12px] px-4 text-[13.5px] font-medium text-white transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111] ${
                  deleteTarget.hasActiveBooking
                    ? "cursor-not-allowed bg-[#d4d4d8] text-[#71717a]"
                    : "cursor-pointer bg-[#e81e1e] hover:bg-[#b3261e]"
                }`}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
