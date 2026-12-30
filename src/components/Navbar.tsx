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
              className="rounded-xl px-3.5 py-2 text-[13.5px] font-medium text-[#5c5d63] transition-colors hover:bg-black/[0.04] hover:text-[#151517]"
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
