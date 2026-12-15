import React from "react";

interface FooterColumn {
  heading: string;
  links: { label: string; href: string }[];
}

const FOOTER_COLUMNS: FooterColumn[] = [
  {
    heading: "Explore",
    links: [
      { label: "Browse", href: "#near-you" },
      { label: "Categories", href: "#browse-category-heading" },
      { label: "How it works", href: "#how-it-works" },
      { label: "List an item", href: "#list-item-banner-heading" },
    ],
  },
  {
    heading: "Help",
    links: [
      { label: "Safety rules", href: "#safety" },
      { label: "Prohibited items", href: "#prohibited-items" },
      { label: "Report a problem", href: "#report" },
      { label: "Contact", href: "#contact" },
    ],
  },
  {
    heading: "Legal",
    links: [
      { label: "Terms", href: "#terms" },
      { label: "Privacy", href: "#privacy" },
      { label: "Deposit and damage policy", href: "#deposit-policy" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="relative z-10 w-full overflow-hidden bg-[#111111] px-8 pt-14 text-white">
      <div className="mx-auto max-w-[1440px]">
        {/* Top Row: Brand on Left, 3 Columns on Right (2 on mobile) */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4">
            <a
              href="#"
              className="inline-block text-[22px] font-semibold tracking-[-0.025em] text-white"
            >
              K<span className="text-[#e81e1e]">ee</span>raya
            </a>
            <p className="mt-3 max-w-[260px] text-[14px] font-normal leading-[1.5] text-white/60">
              Borrow what you need. Lend what you don&apos;t.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-8">
            {FOOTER_COLUMNS.map((col) => (
              <div key={col.heading}>
                <h3 className="text-[12px] font-semibold uppercase tracking-[0.08em] text-white/45">
                  {col.heading}
                </h3>
                <ul className="mt-4 flex flex-col gap-2.5">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <a
                        href={link.href}
                        className="text-[14px] font-normal text-white/70 transition-colors duration-150 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Thin Divider & Bottom Meta */}
        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-[13px] text-white/50 sm:flex-row sm:items-center">
          <span>© 2026 Keeraya</span>
          <span>Made in Pune</span>
        </div>
      </div>

      {/* Full-Width Faint Wordmark Slightly Cut Off at Bottom Edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none mt-8 w-full select-none text-center"
      >
        <span className="block font-[family-name:var(--font-bricolage)] text-[21.5vw] font-extrabold leading-[0.76] tracking-[-0.05em] text-white/[0.045] -mb-[0.14em]">
          Keeraya
        </span>
      </div>
    </footer>
  );
}
