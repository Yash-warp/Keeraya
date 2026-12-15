"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";

const NAV_LINKS = [
  { label: "Browse", href: "#near-you" },
  { label: "How it works", href: "#how-it-works" },
  { label: "Safety", href: "#safety" },
];

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 24);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex flex-col items-center">
      <div
        className={`pointer-events-auto grid grid-cols-2 items-center border transition-all duration-300 ease-out md:grid-cols-[1fr_auto_1fr] ${isScrolled
          ? "mt-4 w-[92%] max-w-4xl rounded-full border-black/10 bg-white/75 px-5 py-2.5 shadow-lg shadow-black/5 backdrop-blur-md sm:px-6"
          : "mt-0 w-full max-w-[1920px] rounded-none border-transparent bg-transparent px-6 py-5 shadow-none sm:px-10 md:px-14"
          }`}
      >
        <a
          href="#"
          className="justify-self-start text-[17px] font-semibold tracking-[-0.025em] text-[#17171a]"
        >
          K<span className="text-[#e81e1e]">ee</span>raya
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 justify-self-center md:flex lg:gap-8"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="whitespace-nowrap text-[13.5px] font-medium tracking-[-0.01em] text-[#5c5d63] transition-colors hover:text-[#151517]"
            >
              {item.label}
            </a>
          ))}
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

          <Link
            href="/login"
            className={`dark-nav-btn inline-flex cursor-pointer items-center justify-center whitespace-nowrap px-5 py-2 text-[13px] font-medium tracking-[-0.01em] text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111] ${isScrolled ? "rounded-full" : "rounded-[11px]"
              }`}
          >
            Log in
          </Link>
        </div>
      </div>

      {/* Compact mobile navigation drawer aligned under the header */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="pointer-events-auto mt-2 flex w-[92%] max-w-md flex-col gap-1 rounded-2xl border border-black/10 bg-white/90 p-2.5 shadow-lg shadow-black/5 backdrop-blur-md md:hidden"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3.5 py-2 text-[13.5px] font-medium text-[#5c5d63] transition-colors hover:bg-black/[0.04] hover:text-[#151517]"
            >
              {item.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
