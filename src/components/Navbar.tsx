"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { getSupabasePublicEnv } from "@/lib/env";
import { createClient } from "@/lib/supabase/client";

interface NavUser {
  id: string;
  firstName: string;
  email: string | null;
}

function NavbarFallback({ solid = false }: { solid?: boolean }) {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex flex-col items-center">
      <div
        className={`pointer-events-auto grid grid-cols-2 items-center border md:grid-cols-[1fr_auto_1fr] ${
          solid
            ? "mt-3 w-[94%] max-w-5xl rounded-full border-black/10 bg-white/85 px-5 py-2.5 shadow-lg shadow-black/5 backdrop-blur-md sm:px-6"
            : "mt-0 w-full max-w-[1920px] rounded-none border-transparent bg-transparent px-6 py-5 shadow-none sm:px-10 md:px-14"
        }`}
      >
        <Link
          href="/"
          className="justify-self-start text-[17px] font-semibold tracking-[-0.025em] text-[#17171a]"
        >
          K<span className="text-[#e81e1e]">ee</span>raya
        </Link>
        <div className="hidden md:block" />
        <Link
          href="/login"
          className={`dark-nav-btn inline-flex items-center justify-center justify-self-end whitespace-nowrap px-5 py-2 text-[13px] font-medium tracking-[-0.01em] text-white ${
            solid ? "rounded-full" : "rounded-[11px]"
          }`}
        >
          Log in
        </Link>
      </div>
    </header>
  );
}

export function Navbar({ solid = false }: { solid?: boolean }) {
  return (
    <Suspense fallback={<NavbarFallback solid={solid} />}>
      <NavbarInner solid={solid} />
    </Suspense>
  );
}

function NavbarInner({ solid = false }: { solid?: boolean }) {
  const pathname = usePathname();
  const router = useRouter();
  const isHome = pathname === "/";
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState<NavUser | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const navLinks = [
    { label: "Browse", href: "/items" },
    { label: "List item", href: "/list" },
    { label: "How it works", href: isHome ? "#how-it-works" : "/#how-it-works" },
    { label: "Safety", href: "/safety" },
  ];

  const navItems = LOGGED_OUT_NAV_LINKS.map((item) => {
    if (!isHome && item.href === "#near-you") {
      return { ...item, href: "/browse", active: pathname === "/browse" };
    }
    return {
      ...item,
      href: isHome ? item.href : `/${item.href}`,
      active: false,
    };
  });

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 24);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const { isConfigured } = getSupabasePublicEnv();
    if (!isConfigured) return;

    const supabase = createClient();
    let mounted = true;

    const applyUser = (
      authUser: {
        id: string;
        email?: string | null;
        user_metadata?: Record<string, unknown>;
      } | null
    ) => {
      if (!mounted) return;
      if (!authUser) {
        setUser(null);
        return;
      }
      const rawName =
        typeof authUser.user_metadata?.full_name === "string"
          ? authUser.user_metadata.full_name
          : typeof authUser.user_metadata?.name === "string"
            ? authUser.user_metadata.name
            : authUser.email?.split("@")[0] || "Member";
      setUser({
        id: authUser.id,
        firstName: rawName.trim().split(/\s+/)[0] || "Member",
        email: authUser.email ?? null,
      });
    };

    supabase.auth.getUser().then(({ data }) => applyUser(data.user));

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        applyUser(session?.user ?? null);
      }
    );

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const handleSignOut = async () => {
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
    } finally {
      setMenuOpen(false);
      setMobileOpen(false);
      setUser(null);
      router.push("/");
      router.refresh();
    }
  };

  const floating = isScrolled || solid;

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex flex-col items-center">
      <div
        className={`pointer-events-auto grid grid-cols-2 items-center border transition-all duration-300 ease-out md:grid-cols-[1fr_auto_1fr] ${
          floating
            ? "mt-3 w-[94%] max-w-5xl rounded-full border-black/10 bg-white/85 px-5 py-2.5 shadow-lg shadow-black/5 backdrop-blur-md sm:px-6"
            : "mt-0 w-full max-w-[1920px] rounded-none border-transparent bg-transparent px-6 py-5 shadow-none sm:px-10 md:px-14"
        }`}
      >
        <Link
          href="/"
          className="justify-self-start text-[17px] font-semibold tracking-[-0.025em] text-[#17171a]"
        >
          K<span className="text-[#e81e1e]">ee</span>raya
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-6 justify-self-center md:flex lg:gap-8"
        >
          {navLinks.map((item) => {
            const isActive =
              item.href !== "/" &&
              !item.href.includes("#") &&
              pathname.startsWith(item.href);
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`whitespace-nowrap text-[13.5px] font-medium tracking-[-0.01em] transition-colors ${
                  isActive
                    ? "text-[#141416]"
                    : "text-[#5c5d63] hover:text-[#151517]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 justify-self-end">
          <button
            type="button"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#4b4c52] transition-colors hover:bg-black/5 hover:text-[#151517] md:hidden"
          >
            <svg
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              aria-hidden="true"
            >
              {mobileOpen ? (
                <>
                  <path d="M18 6 6 18" />
                  <path d="m6 6 12 12" />
                </>
              ) : (
                <>
                  <path d="M4 7h16" />
                  <path d="M4 12h16" />
                  <path d="M4 17h16" />
                </>
              )}
            </svg>
          </button>

          {user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-expanded={menuOpen}
                className={`inline-flex cursor-pointer items-center gap-2 border border-black/10 bg-[#111111] px-3.5 py-1.5 text-[13px] font-medium tracking-[-0.01em] text-white transition-all hover:bg-[#2a2a2a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111] ${
                  floating ? "rounded-full" : "rounded-[11px]"
                }`}
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#e81e1e] text-[11px] font-bold text-white">
                  {user.firstName.charAt(0).toUpperCase()}
                </span>
                <span className="max-w-[90px] truncate">{user.firstName}</span>
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-48 overflow-hidden rounded-2xl border border-black/10 bg-white p-1.5 shadow-xl shadow-black/10">
                  <Link
                    href="/dashboard"
                    onClick={() => setMenuOpen(false)}
                    className="block rounded-xl px-3 py-2 text-[13px] font-medium text-[#141416] transition-colors hover:bg-[#F3F3F5]"
                  >
                    Dashboard
                  </Link>
                  <Link
                    href="/list"
                    onClick={() => setMenuOpen(false)}
                    className="block rounded-xl px-3 py-2 text-[13px] font-medium text-[#141416] transition-colors hover:bg-[#F3F3F5]"
                  >
                    List an item
                  </Link>
                  <Link
                    href="/dashboard?tab=saved"
                    onClick={() => setMenuOpen(false)}
                    className="block rounded-xl px-3 py-2 text-[13px] font-medium text-[#141416] transition-colors hover:bg-[#F3F3F5]"
                  >
                    Saved items
                  </Link>
                  <div className="my-1 h-px bg-black/[0.07]" />
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="w-full cursor-pointer rounded-xl px-3 py-2 text-left text-[13px] font-medium text-[#e81e1e] transition-colors hover:bg-[#FFF0F0]"
                  >
                    Log out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              href="/login"
              className={`dark-nav-btn inline-flex cursor-pointer items-center justify-center whitespace-nowrap px-5 py-2 text-[13px] font-medium tracking-[-0.01em] text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111] ${
                floating ? "rounded-full" : "rounded-[11px]"
              }`}
            >
              Log in
            </Link>
          )}
        </div>
      </div>

      {/* Compact mobile navigation drawer aligned under the header */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="pointer-events-auto mt-2 flex w-[92%] max-w-md flex-col gap-1 rounded-2xl border border-black/10 bg-white/95 p-2.5 shadow-lg shadow-black/5 backdrop-blur-md md:hidden"
        >
          {navLinks.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`rounded-xl px-3.5 py-2 text-[13.5px] font-medium transition-colors hover:bg-black/[0.04] hover:text-[#151517] ${
                item.active ? "text-[#151517]" : "text-[#5c5d63]"
              }`}
            >
              {item.label}
            </Link>
          ))}
          {user && (
            <>
              <div className="my-1 h-px bg-black/[0.07]" />
              <Link
                href="/dashboard"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3.5 py-2 text-[13.5px] font-medium text-[#141416] transition-colors hover:bg-black/[0.04]"
              >
                Dashboard
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                className="cursor-pointer rounded-xl px-3.5 py-2 text-left text-[13.5px] font-medium text-[#e81e1e] transition-colors hover:bg-[#FFF0F0]"
              >
                Log out
              </button>
            </>
          )}
        </nav>
      )}
    </header>
  );
}

/* Flat, two-row logged-in marketplace navbar */
function LoggedInNavbar({
  pathname,
  searchParams,
  onLogOut,
}: {
  pathname: string;
  searchParams: URLSearchParams;
  onLogOut: () => void;
}) {
  const router = useRouter();
  const { pickupArea, setPickupArea } = usePickupArea();
  const { unreadRequests, unreadMessages } = useNotifications();
  const user = {
    firstName: MOCK_USER.firstName,
    unreadRequests,
    unreadMessages,
  };

  const urlQ = searchParams.get("q") ?? "";
  const urlCat = searchParams.get("category") ?? "all";

  const [prevUrlQ, setPrevUrlQ] = useState(urlQ);
  const [searchText, setSearchText] = useState(urlQ);
  if (urlQ !== prevUrlQ) {
    setPrevUrlQ(urlQ);
    setSearchText(urlQ);
  }

  const normalizedCat = SEARCH_CATEGORIES.some((c) => c.value === urlCat)
    ? urlCat
    : "all";
  const [prevUrlCat, setPrevUrlCat] = useState(normalizedCat);
  const [searchCategory, setSearchCategory] = useState(normalizedCat);
  if (normalizedCat !== prevUrlCat) {
    setPrevUrlCat(normalizedCat);
    setSearchCategory(normalizedCat);
  }

  const [pickupOpen, setPickupOpen] = useState(false);
  const [pickupDraft, setPickupDraft] = useState(pickupArea);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [navbarHidden, setNavbarHidden] = useState(false);

  const desktopSearchRef = useRef<HTMLInputElement | null>(null);
  const mobileSearchRef = useRef<HTMLInputElement | null>(null);
  const pickupWrapRef = useRef<HTMLDivElement | null>(null);
  const pickupTriggerRef = useRef<HTMLButtonElement | null>(null);
  const profileWrapRef = useRef<HTMLDivElement | null>(null);
  const profileTriggerRef = useRef<HTMLButtonElement | null>(null);
  const lastScrollYRef = useRef(0);
  const rafIdRef = useRef(0);
  const hashLockUntilRef = useRef(0);
  const keepVisibleRef = useRef(false);

  useEffect(() => {
    keepVisibleRef.current = searchFocused || pickupOpen || profileOpen;
  }, [searchFocused, pickupOpen, profileOpen]);

  // Keep whole navbar visible when opening with a #section link
  useEffect(() => {
    const triggerHashLock = () => {
      if (window.location.hash) {
        hashLockUntilRef.current = Date.now() + 900;
        window.requestAnimationFrame(() => {
          setNavbarHidden(false);
          lastScrollYRef.current = Math.max(0, window.scrollY);
        });
      }
    };

    triggerHashLock();
    window.addEventListener("hashchange", triggerHashLock);
    return () => window.removeEventListener("hashchange", triggerHashLock);
  }, [pathname]);

  // Unified whole-navbar scroll hide/show via rAF + passive scroll listener
  useEffect(() => {
    lastScrollYRef.current = Math.max(0, window.scrollY);

    const handleScroll = () => {
      if (rafIdRef.current !== 0) return;

      rafIdRef.current = window.requestAnimationFrame(() => {
        rafIdRef.current = 0;
        const currentY = Math.max(0, window.scrollY);

        if (currentY <= 8) {
          setNavbarHidden(false);
          lastScrollYRef.current = currentY;
          return;
        }

        if (keepVisibleRef.current || Date.now() < hashLockUntilRef.current) {
          setNavbarHidden(false);
          lastScrollYRef.current = currentY;
          return;
        }

        const delta = currentY - lastScrollYRef.current;
        if (Math.abs(delta) < 8) {
          return;
        }

        if (delta >= 8) {
          setNavbarHidden(true);
        } else if (delta <= -8) {
          setNavbarHidden(false);
        }

        lastScrollYRef.current = currentY;
      });
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (rafIdRef.current !== 0) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = 0;
      }
    };
  }, []);

  // Global "/" shortcut focuses the visible search bar
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const target = e.target as HTMLElement | null;
        const tag = target?.tagName;
        if (
          tag === "INPUT" ||
          tag === "TEXTAREA" ||
          tag === "SELECT" ||
          target?.isContentEditable
        ) {
          return;
        }
        e.preventDefault();
        const isDesktop = window.matchMedia("(min-width: 768px)").matches;
        if (isDesktop) {
          desktopSearchRef.current?.focus();
        } else {
          mobileSearchRef.current?.focus();
        }
      } else if (e.key === "Escape") {
        if (pickupOpen) {
          setPickupOpen(false);
          pickupTriggerRef.current?.focus();
        }
        if (profileOpen) {
          setProfileOpen(false);
          profileTriggerRef.current?.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [pickupOpen, profileOpen]);

  // Outside click closes popups/dropdowns cleanly
  useEffect(() => {
    if (!pickupOpen && !profileOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        pickupOpen &&
        pickupWrapRef.current &&
        !pickupWrapRef.current.contains(target)
      ) {
        setPickupOpen(false);
      }
      if (
        profileOpen &&
        profileWrapRef.current &&
        !profileWrapRef.current.contains(target)
      ) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, [pickupOpen, profileOpen]);

  const handleSearchSubmit = (e: React.FormEvent, useCategory = true) => {
    e.preventDefault();
    const params = new URLSearchParams();
    const qTrimmed = searchText.trim();
    if (qTrimmed) params.set("q", qTrimmed);
    if (useCategory && searchCategory && searchCategory !== "all") {
      params.set("category", searchCategory);
    }
    const qs = params.toString();
    router.push(qs ? `/browse?${qs}` : "/browse");
  };

  const handlePickupSave = (area: string) => {
    setPickupArea(area || DEFAULT_PICKUP_AREA);
    setPickupOpen(false);
  };

  const effectiveHidden =
    navbarHidden && !searchFocused && !pickupOpen && !profileOpen;

  return (
    <>
      {/* Fixed Header (slides up/down cleanly without layout jump) */}
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-transform duration-[250ms] ease-out motion-reduce:transition-none ${
          effectiveHidden
            ? "-translate-y-full pointer-events-none"
            : "translate-y-0"
        }`}
      >
        {/* ROW 1: MAIN BAR (#111111, 64px on desktop) */}
        <div className="relative z-50 w-full bg-[#111111] text-white">
          {/* Desktop Row 1 (md and up) */}
          <div className="mx-auto hidden h-16 w-full max-w-[1920px] items-center gap-4 px-5 md:flex lg:gap-5 lg:px-8">
            {/* Logo -> /?home=1 */}
            <Link
              href="/?home=1"
              className="shrink-0 rounded text-[19px] font-semibold tracking-[-0.025em] text-white transition-colors duration-150 hover:text-white/85 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              K<span className="text-[#e81e1e]">ee</span>raya
            </Link>

            {/* Pickup Area Selector */}
            <div ref={pickupWrapRef} className="relative shrink-0">
              <button
                ref={pickupTriggerRef}
                type="button"
                aria-expanded={pickupOpen}
                aria-haspopup="dialog"
                onClick={() => {
                  setPickupDraft(pickupArea);
                  setPickupOpen((prev) => !prev);
                  setProfileOpen(false);
                }}
                className="flex cursor-pointer items-center gap-1.5 rounded-[8px] px-2.5 py-1.5 text-left transition-colors duration-150 hover:bg-[#1f1f22] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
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
                  className="shrink-0 text-[#e81e1e]"
                >
                  <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
                <span className="min-w-0">
                  <span className="block text-[10.5px] leading-tight text-[#a1a3aa]">
                    Pickup near
                  </span>
                  <span className="block max-w-[132px] truncate text-[13px] font-semibold leading-tight text-white">
                    {pickupArea}
                  </span>
                </span>
              </button>

              {pickupOpen && (
                <div
                  role="dialog"
                  aria-label="Choose pickup area"
                  className="absolute top-full left-0 z-50 mt-2 w-[280px] rounded-[12px] border border-black/15 bg-white p-4 text-[#141416]"
                >
                  <p className="text-[13px] font-semibold text-[#141416]">
                    Change pickup area
                  </p>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handlePickupSave(pickupDraft);
                    }}
                    className="mt-2.5 flex gap-2"
                  >
                    <label htmlFor="pickup-area-input" className="sr-only">
                      Pickup area
                    </label>
                    <input
                      id="pickup-area-input"
                      type="text"
                      value={pickupDraft}
                      onChange={(e) => setPickupDraft(e.target.value)}
                      placeholder="Enter neighbourhood"
                      className="h-9 flex-1 rounded-[8px] border border-black/15 bg-white px-2.5 text-[13px] text-[#141416] placeholder:text-[#8c8e95] focus:border-[#111111] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="h-9 shrink-0 cursor-pointer rounded-[8px] bg-[#111111] px-3 text-[12.5px] font-medium text-white transition-colors duration-150 hover:bg-[#2a2a2a] focus-visible:outline-2 focus-visible:outline-[#111111]"
                    >
                      Save
                    </button>
                  </form>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {SUGGESTED_PICKUP_AREAS.map((area) => (
                      <button
                        key={area}
                        type="button"
                        onClick={() => handlePickupSave(area)}
                        className={`cursor-pointer rounded-full border px-2.5 py-1 text-[11.5px] font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#111111] ${
                          pickupArea === area
                            ? "border-[#e81e1e] bg-[#e81e1e] text-white"
                            : "border-black/12 bg-[#FAFAFA] text-[#3a3b40] hover:border-black/25 hover:bg-[#ededf0]"
                        }`}
                      >
                        {area}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Wide Centered White Search Bar (8px rounded corners) */}
            <form
              onSubmit={(e) => handleSearchSubmit(e, true)}
              className="flex h-10 min-w-0 flex-1 items-center overflow-hidden rounded-[8px] bg-white"
            >
              <label htmlFor="logged-in-search-category" className="sr-only">
                Search category
              </label>
              <div className="relative flex h-full shrink-0 items-center border-r border-black/10 bg-[#f4f4f6]">
                <select
                  id="logged-in-search-category"
                  value={searchCategory}
                  onChange={(e) => setSearchCategory(e.target.value)}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setSearchFocused(false)}
                  className="h-full cursor-pointer appearance-none bg-transparent pr-7 pl-3 text-[12.5px] font-medium text-[#141416] focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#111111]"
                >
                  {SEARCH_CATEGORIES.map((cat) => (
                    <option key={cat.value} value={cat.value}>
                      {cat.label}
                    </option>
                  ))}
                </select>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-2 text-[#5c5d63]"
                >
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  >
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </span>
              </div>

              <label htmlFor="logged-in-search-desktop" className="sr-only">
                What do you need?
              </label>
              <input
                ref={desktopSearchRef}
                id="logged-in-search-desktop"
                type="search"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setSearchFocused(false)}
                placeholder="What do you need?"
                className="h-full min-w-0 flex-1 bg-white px-3.5 text-[13.5px] text-[#141416] placeholder:text-[#76787e] focus:outline-none [&::-webkit-search-cancel-button]:hidden"
              />

              <button
                type="submit"
                aria-label="Search"
                className="flex h-full w-11 shrink-0 cursor-pointer items-center justify-center bg-[#e81e1e] text-white transition-colors duration-150 hover:bg-[#c81818] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-white"
              >
                <svg
                  aria-hidden="true"
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="M20 20l-4-4" />
                </svg>
              </button>
            </form>

            {/* Right Controls in exact order: My requests, Messages, Profile, List an item */}
            <div className="flex shrink-0 items-center gap-4 lg:gap-5">
              <Link
                href="/requests"
                aria-label={
                  user.unreadRequests > 0
                    ? "My requests (unread updates)"
                    : "My requests"
                }
                className="relative inline-flex items-center gap-1.5 whitespace-nowrap rounded px-1 py-1 text-[13px] font-medium text-white/85 transition-colors duration-150 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <span>My requests</span>
                {user.unreadRequests > 0 && (
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 rounded-full bg-[#e81e1e]"
                  />
                )}
              </Link>

              <Link
                href="/messages"
                aria-label={
                  user.unreadMessages > 0
                    ? "Messages (unread messages)"
                    : "Messages"
                }
                className="relative inline-flex items-center gap-1.5 whitespace-nowrap rounded px-1 py-1 text-[13px] font-medium text-white/85 transition-colors duration-150 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <span>Messages</span>
                {user.unreadMessages > 0 && (
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 rounded-full bg-[#e81e1e]"
                  />
                )}
              </Link>

              {/* Desktop Profile Dropdown */}
              <div ref={profileWrapRef} className="relative">
                <button
                  ref={profileTriggerRef}
                  type="button"
                  aria-expanded={profileOpen}
                  aria-haspopup="menu"
                  onClick={() => {
                    setProfileOpen((prev) => !prev);
                    setPickupOpen(false);
                  }}
                  className="flex cursor-pointer items-center gap-1.5 rounded-[8px] px-2.5 py-1.5 text-left transition-colors duration-150 hover:bg-[#1f1f22] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <span>
                    <span className="block text-[10.5px] leading-tight text-[#a1a3aa]">
                      Hello, {user.firstName}
                    </span>
                    <span className="flex items-center gap-1 text-[13px] font-semibold leading-tight text-white">
                      <span>Account</span>
                      <svg
                        aria-hidden="true"
                        width="12"
                        height="12"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        className="text-white/75"
                      >
                        <path d="m6 9 6 6 6-6" />
                      </svg>
                    </span>
                  </span>
                </button>

                {profileOpen && (
                  <div
                    role="menu"
                    aria-label="Account menu"
                    className="absolute top-full right-0 z-50 mt-2 w-56 rounded-[12px] border border-black/15 bg-white py-1.5 text-[#141416]"
                  >
                    <Link
                      role="menuitem"
                      href="/my-items"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center justify-between px-4 py-2 text-[13.5px] font-medium text-[#141416] transition-colors duration-150 hover:bg-[#f4f4f6] focus-visible:bg-[#f4f4f6] focus-visible:outline-none"
                    >
                      <span>My items</span>
                    </Link>
                    <Link
                      role="menuitem"
                      href="/requests"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center justify-between px-4 py-2 text-[13.5px] font-medium text-[#141416] transition-colors duration-150 hover:bg-[#f4f4f6] focus-visible:bg-[#f4f4f6] focus-visible:outline-none"
                    >
                      <span>My requests</span>
                      {user.unreadRequests > 0 && (
                        <span className="h-2 w-2 rounded-full bg-[#e81e1e]" />
                      )}
                    </Link>
                    <Link
                      role="menuitem"
                      href="/messages"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center justify-between px-4 py-2 text-[13.5px] font-medium text-[#141416] transition-colors duration-150 hover:bg-[#f4f4f6] focus-visible:bg-[#f4f4f6] focus-visible:outline-none"
                    >
                      <span>Messages</span>
                      {user.unreadMessages > 0 && (
                        <span className="h-2 w-2 rounded-full bg-[#e81e1e]" />
                      )}
                    </Link>
                    <Link
                      role="menuitem"
                      href="/settings"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center justify-between px-4 py-2 text-[13.5px] font-medium text-[#141416] transition-colors duration-150 hover:bg-[#f4f4f6] focus-visible:bg-[#f4f4f6] focus-visible:outline-none"
                    >
                      <span>Settings</span>
                    </Link>
                    <div className="my-1 border-t border-black/10" />
                    <button
                      role="menuitem"
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        onLogOut();
                      }}
                      className="flex w-full cursor-pointer items-center px-4 py-2 text-left text-[13.5px] font-medium text-[#e81e1e] transition-colors duration-150 hover:bg-[#f4f4f6] focus-visible:bg-[#f4f4f6] focus-visible:outline-none"
                    >
                      Log out
                    </button>
                  </div>
                )}
              </div>

              {/* Flat White "List an item" Button */}
              <Link
                href="/list"
                className="inline-flex h-9 shrink-0 items-center justify-center whitespace-nowrap rounded-[8px] bg-white px-3.5 text-[13px] font-semibold text-[#111111] transition-colors duration-150 hover:bg-[#e5e5e7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                List an item
              </Link>
            </div>
          </div>

          {/* Mobile Row 1 (< md): Logo, List button, Profile button */}
          <div className="flex h-14 items-center justify-between px-4 md:hidden">
            <Link
              href="/?home=1"
              className="rounded text-[18px] font-semibold tracking-[-0.025em] text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              K<span className="text-[#e81e1e]">ee</span>raya
            </Link>

            <div className="flex items-center gap-2">
              <Link
                href="/list"
                className="inline-flex h-8 items-center justify-center rounded-[8px] bg-white px-3 text-[12.5px] font-semibold text-[#111111] transition-colors duration-150 hover:bg-[#e5e5e7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                List
              </Link>

              <div className="relative">
                <button
                  type="button"
                  aria-expanded={profileOpen}
                  aria-haspopup="menu"
                  aria-label="Account menu"
                  onClick={() => setProfileOpen((prev) => !prev)}
                  className="relative flex h-8 cursor-pointer items-center gap-1 rounded-[8px] border border-white/15 bg-[#1c1c1e] px-2.5 text-[12.5px] font-medium text-white transition-colors duration-150 hover:bg-[#2a2a2d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <span>{user.firstName}</span>
                  {(user.unreadRequests > 0 || user.unreadMessages > 0) && (
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full bg-[#e81e1e]"
                    />
                  )}
                </button>

                {profileOpen && (
                  <div
                    role="menu"
                    aria-label="Mobile account menu"
                    className="fixed top-14 right-4 z-50 w-64 rounded-[12px] border border-black/15 bg-white py-2 text-[#141416]"
                  >
                    <div className="border-b border-black/10 px-4 pb-2">
                      <p className="text-[11px] text-[#76787e]">
                        Hello, {user.firstName}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setProfileOpen(false);
                          setPickupDraft(pickupArea);
                          setPickupOpen(true);
                        }}
                        className="mt-1 flex w-full cursor-pointer items-center justify-between text-left text-[12.5px] font-medium text-[#141416] hover:text-[#e81e1e]"
                      >
                        <span className="truncate">
                          Pickup near: {pickupArea}
                        </span>
                        <span className="text-[11px] text-[#e81e1e]">Edit</span>
                      </button>
                    </div>

                    <Link
                      role="menuitem"
                      href="/my-items"
                      onClick={() => setProfileOpen(false)}
                      className="block px-4 py-2 text-[13.5px] font-medium hover:bg-[#f4f4f6]"
                    >
                      My items
                    </Link>
                    <Link
                      role="menuitem"
                      href="/requests"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center justify-between px-4 py-2 text-[13.5px] font-medium hover:bg-[#f4f4f6]"
                    >
                      <span>My requests</span>
                      {user.unreadRequests > 0 && (
                        <span className="h-2 w-2 rounded-full bg-[#e81e1e]" />
                      )}
                    </Link>
                    <Link
                      role="menuitem"
                      href="/messages"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center justify-between px-4 py-2 text-[13.5px] font-medium hover:bg-[#f4f4f6]"
                    >
                      <span>Messages</span>
                      {user.unreadMessages > 0 && (
                        <span className="h-2 w-2 rounded-full bg-[#e81e1e]" />
                      )}
                    </Link>
                    <Link
                      role="menuitem"
                      href="/settings"
                      onClick={() => setProfileOpen(false)}
                      className="block px-4 py-2 text-[13.5px] font-medium hover:bg-[#f4f4f6]"
                    >
                      Settings
                    </Link>
                    <div className="my-1 border-t border-black/10" />
                    <button
                      role="menuitem"
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        onLogOut();
                      }}
                      className="flex w-full cursor-pointer items-center px-4 py-2 text-left text-[13.5px] font-medium text-[#e81e1e] hover:bg-[#f4f4f6]"
                    >
                      Log out
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Mobile Search Bar (< md): Full width, without category dropdown */}
          <div className="px-4 pb-3 md:hidden">
            <form
              onSubmit={(e) => handleSearchSubmit(e, false)}
              className="flex h-10 w-full items-center overflow-hidden rounded-[8px] bg-white"
            >
              <label htmlFor="logged-in-search-mobile" className="sr-only">
                What do you need?
              </label>
              <input
                ref={mobileSearchRef}
                id="logged-in-search-mobile"
                type="search"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setSearchFocused(false)}
                placeholder="What do you need?"
                className="h-full min-w-0 flex-1 bg-white px-3.5 text-[14px] text-[#141416] placeholder:text-[#76787e] focus:outline-none [&::-webkit-search-cancel-button]:hidden"
              />
              <button
                type="submit"
                aria-label="Search"
                className="flex h-full w-11 shrink-0 cursor-pointer items-center justify-center bg-[#e81e1e] text-white transition-colors duration-150 hover:bg-[#c81818] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-white"
              >
                <svg
                  aria-hidden="true"
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="M20 20l-4-4" />
                </svg>
              </button>
            </form>
          </div>
        </div>
      </header>

      {/* Mobile Pickup Area Popup (when opened from mobile Profile menu) */}
      {pickupOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Choose pickup area"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 md:hidden"
        >
          <div
            aria-hidden="true"
            onClick={() => setPickupOpen(false)}
            className="fixed inset-0 bg-black/50"
          />
          <div className="relative z-10 w-full max-w-[340px] rounded-[16px] bg-white p-5 text-[#141416]">
            <div className="flex items-center justify-between">
              <p className="text-[14px] font-semibold">Change pickup area</p>
              <button
                type="button"
                aria-label="Close pickup area dialog"
                onClick={() => setPickupOpen(false)}
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#5c5d63] hover:bg-black/5"
              >
                ×
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handlePickupSave(pickupDraft);
              }}
              className="mt-3 flex gap-2"
            >
              <input
                type="text"
                value={pickupDraft}
                onChange={(e) => setPickupDraft(e.target.value)}
                placeholder="Enter neighbourhood"
                className="h-10 flex-1 rounded-[8px] border border-black/15 px-3 text-[13.5px] focus:border-[#111111] focus:outline-none"
              />
              <button
                type="submit"
                className="h-10 cursor-pointer rounded-[8px] bg-[#111111] px-4 text-[13px] font-medium text-white hover:bg-[#2a2a2a]"
              >
                Save
              </button>
            </form>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {SUGGESTED_PICKUP_AREAS.map((area) => (
                <button
                  key={area}
                  type="button"
                  onClick={() => handlePickupSave(area)}
                  className={`cursor-pointer rounded-full border px-2.5 py-1 text-[12px] font-medium transition-colors ${
                    pickupArea === area
                      ? "border-[#e81e1e] bg-[#e81e1e] text-white"
                      : "border-black/12 bg-[#FAFAFA] text-[#3a3b40] hover:bg-[#ededf0]"
                  }`}
                >
                  {area}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function NavbarInner() {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isLoggedIn, signOut } = useAuth();

  const loggedInParam = searchParams.get("loggedin");

  // Temporary ?loggedin=1 / ?loggedin=0 query override for easy switching
  useEffect(() => {
    if (loggedInParam === "1" && !isLoggedIn) {
      signInMock();
    } else if (loggedInParam === "0" && isLoggedIn) {
      signOutMock();
    }
  }, [loggedInParam, isLoggedIn]);

  // Mark internal site navigation whenever visiting a non-home route
  useEffect(() => {
    if (pathname !== "/") {
      try {
        window.sessionStorage.setItem(INTERNAL_ORIGIN_KEY, "1");
      } catch {
        // Ignore storage errors
      }
    }
  }, [pathname]);

  // Keep /login layout strictly standalone without navbar
  if (pathname === "/login") {
    return null;
  }

  const effectiveLoggedIn =
    loggedInParam === "1"
      ? true
      : loggedInParam === "0"
        ? false
        : isLoggedIn;

  const handleLogOut = () => {
    signOut();
    if (loggedInParam === "1") {
      const nextParams = new URLSearchParams(searchParams.toString());
      nextParams.delete("loggedin");
      const qs = nextParams.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    }
  };

  // Homepage ("/") always uses the rounded-pill navbar
  if (pathname === "/") {
    return <LoggedOutNavbar pathname={pathname} isLoggedIn={effectiveLoggedIn} />;
  }

  if (effectiveLoggedIn) {
    return (
      <LoggedInNavbar
        pathname={pathname}
        searchParams={searchParams}
        onLogOut={handleLogOut}
      />
    );
  }

  return <LoggedOutNavbar pathname={pathname} />;
}

export function Navbar() {
  return (
    <Suspense
      fallback={
        <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex flex-col items-center">
          <div className="pointer-events-auto grid w-full max-w-[1920px] grid-cols-2 items-center border border-transparent bg-transparent px-6 py-5 sm:px-10 md:grid-cols-[1fr_auto_1fr] md:px-14">
            <span className="justify-self-start text-[17px] font-semibold tracking-[-0.025em] text-[#17171a]">
              K<span className="text-[#e81e1e]">ee</span>raya
            </span>
          </div>
        </header>
      }
    >
      <NavbarInner />
    </Suspense>
  );
}
