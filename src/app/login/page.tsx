import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/components/LoginForm";

export const metadata: Metadata = {
  title: "Log in — Keeraya",
  description: "Log in to Keeraya to borrow what you need nearby.",
};

export default function LoginPage() {
  return (
    <main className="grid min-h-screen w-full grid-cols-1 lg:grid-cols-2">
      {/* Left Column: Full-Bleed Photo Panel with Flat 45% Dark Overlay */}
      <section
        aria-label="Keeraya showcase"
        className="relative flex min-h-[260px] flex-col justify-between overflow-hidden bg-[#111111] px-6 py-8 text-white sm:min-h-[320px] sm:px-10 sm:py-10 lg:min-h-screen lg:px-14 lg:py-12"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/login.jpg"
          alt=""
          aria-hidden="true"
          draggable={false}
          className="absolute inset-0 h-full w-full select-none object-cover object-[50%_28%]"
        />

        {/* Flat 45% black overlay for text legibility */}
        <div aria-hidden="true" className="absolute inset-0 bg-black/45" />

        {/* Logo at top left */}
        <div className="relative z-10">
          <Link
            href="/"
            className="inline-block rounded text-[18px] font-semibold tracking-[-0.025em] text-white transition-colors hover:text-white/90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            K<span className="text-[#e81e1e]">ee</span>raya
          </Link>
        </div>

        {/* Headline at bottom left */}
        <div className="relative z-10 max-w-[460px]">
          <h2 className="font-[family-name:var(--font-bricolage)] text-[28px] font-extrabold leading-[1.08] tracking-[-0.035em] text-white sm:text-[34px] lg:text-[42px]">
            Your neighbours saved your stuff a spot
            <span className="text-[#e81e1e]">.</span>
          </h2>
        </div>
      </section>

      {/* Right Column: Off-White Faint Grid + Centered Login Form */}
      <section
        aria-label="Log in form"
        className="flex flex-col px-6 py-7 sm:px-10 sm:py-10 lg:px-14 lg:py-12"
        style={{
          backgroundColor: "#FAFAFA",
          backgroundImage:
            "linear-gradient(to right, rgba(0, 0, 0, 0.032) 1px, transparent 1px), linear-gradient(to bottom, rgba(0, 0, 0, 0.032) 1px, transparent 1px)",
          backgroundSize: "68px 68px",
          backgroundPosition: "center top",
        }}
      >
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-md py-1 text-[13.5px] font-medium tracking-[-0.01em] text-[#5c5d63] transition-colors hover:text-[#111111] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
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
            <span>Back to home</span>
          </Link>
        </div>

        <div className="mx-auto flex w-full max-w-[420px] flex-1 items-center justify-center py-8 lg:py-10">
          <Suspense
            fallback={
              <div className="h-[460px] w-full animate-pulse rounded-[24px] border border-black/10 bg-white" />
            }
          >
            <LoginForm />
          </Suspense>
        </div>
      </section>
    </main>
  );
}
