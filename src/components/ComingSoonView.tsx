import React from "react";
import Link from "next/link";
import { Footer } from "./Footer";

interface ComingSoonViewProps {
  title: string;
  description: string;
  secondaryLink?: { label: string; href: string };
}

export function ComingSoonView({
  title,
  description,
  secondaryLink,
}: ComingSoonViewProps) {
  return (
    <div className="flex min-h-screen w-full flex-col bg-[#FAFAFA] text-[#141416]">
      <main
        className="flex flex-1 items-center justify-center px-8 pt-28 pb-14 md:pt-32 md:pb-16"
        style={{
          backgroundColor: "#FAFAFA",
          backgroundImage:
            "linear-gradient(to right, rgba(0, 0, 0, 0.032) 1px, transparent 1px), linear-gradient(to bottom, rgba(0, 0, 0, 0.032) 1px, transparent 1px)",
          backgroundSize: "68px 68px",
          backgroundPosition: "center top",
        }}
      >
        <div className="w-full max-w-[560px] rounded-[24px] border border-black/10 bg-white p-8 text-center sm:p-11">
          <span className="inline-block rounded-full border border-[#e81e1e]/35 bg-[#e81e1e]/6 px-3.5 py-1 text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#e81e1e]">
            Coming soon
          </span>

          <h1 className="mt-5 font-[family-name:var(--font-bricolage)] text-[32px] font-extrabold leading-[1.08] tracking-[-0.04em] text-[#141416] sm:text-[42px]">
            {title}
            <span className="text-[#e81e1e]">.</span>
          </h1>

          <p className="mx-auto mt-3.5 max-w-[420px] text-[15px] leading-[1.55] text-[#5c5d63]">
            {description}
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/browse"
              className="inline-flex h-11 items-center justify-center rounded-[14px] bg-[#111111] px-6 text-[14px] font-medium text-white transition-colors duration-150 hover:bg-[#2a2a2a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
            >
              Browse items
            </Link>

            {secondaryLink ? (
              <Link
                href={secondaryLink.href}
                className="inline-flex h-11 items-center justify-center rounded-[14px] border border-black/15 bg-white px-6 text-[14px] font-medium text-[#141416] transition-colors duration-150 hover:border-black/30 hover:bg-[#f4f4f5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
              >
                {secondaryLink.label}
              </Link>
            ) : (
              <Link
                href="/"
                className="inline-flex h-11 items-center justify-center rounded-[14px] border border-black/15 bg-white px-6 text-[14px] font-medium text-[#141416] transition-colors duration-150 hover:border-black/30 hover:bg-[#f4f4f5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
              >
                Back to home
              </Link>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
