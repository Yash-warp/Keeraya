import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { ReportForm } from "@/components/ReportForm";

export const metadata: Metadata = {
  title: "Safety rules & policies — Keeraya",
  description:
    "How Keeraya keeps neighbour-to-neighbour borrowing safe, fair, and simple.",
};

const RULES = [
  {
    num: "01",
    title: "Verify before handover",
    body: "Always meet in a well-lit public spot (like a campus gate, café, or building lobby) and confirm the borrower's name matches their Keeraya profile.",
  },
  {
    num: "02",
    title: "Agree on deposit upfront",
    body: "Both owner and borrower see the exact daily rate and refundable deposit on the booking request before confirming.",
  },
  {
    num: "03",
    title: "Take Before & After photos",
    body: "Upload timestamped handover photos inside your Dashboard when the item leaves and when it returns. This protects both sides if a dispute happens.",
  },
  {
    num: "04",
    title: "Leave two-way reviews",
    body: "Once a booking is returned or completed, rate each other honestly so trustworthy neighbours stand out.",
  },
];

export default function SafetyPage() {
  return (
    <main
      className="min-h-screen w-full"
      style={{
        backgroundColor: "#F6F4F2",
        backgroundImage:
          "linear-gradient(to right, rgba(0, 0, 0, 0.032) 1px, transparent 1px), linear-gradient(to bottom, rgba(0, 0, 0, 0.032) 1px, transparent 1px)",
        backgroundSize: "68px 68px",
      }}
    >
      <Navbar solid />
      <section className="px-5 pt-28 pb-16 sm:px-8 md:pt-32">
        <div className="mx-auto max-w-[960px] space-y-8">
          <div>
            <h1 className="font-[family-name:var(--font-bricolage)] text-[34px] font-extrabold leading-[1.06] tracking-[-0.04em] text-[#141416] sm:text-[48px]">
              Safety rules<span className="text-[#e81e1e]">.</span>
            </h1>
            <p className="mt-2.5 max-w-[640px] text-[15px] text-[#5c5d63]">
              Simple rules that keep borrowing stress-free for everyone on
              Keeraya.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {RULES.map((rule) => (
              <div
                key={rule.num}
                className="rounded-[20px] border border-black/10 bg-white p-6"
              >
                <span className="font-[family-name:var(--font-bricolage)] text-[14px] font-extrabold text-[#e81e1e]">
                  {rule.num}
                </span>
                <h2 className="mt-1 text-[18px] font-semibold text-[#141416]">
                  {rule.title}
                </h2>
                <p className="mt-2 text-[14px] leading-[1.55] text-[#5c5d63]">
                  {rule.body}
                </p>
              </div>
            ))}
          </div>

          <div
            id="prohibited"
            className="scroll-mt-28 rounded-[24px] border border-black/10 bg-white p-6 sm:p-8"
          >
            <h2 className="font-[family-name:var(--font-bricolage)] text-[24px] font-bold text-[#141416]">
              Prohibited items
            </h2>
            <p className="mt-2 text-[14px] leading-[1.6] text-[#5c5d63]">
              Do not list weapons, hazardous chemicals, illegal substances,
              prescription medications, government IDs, bank cards, or unsafe
              uninspected electrical appliances. Listings violating these rules
              will be removed immediately.
            </p>
          </div>

          <div
            id="deposit-policy"
            className="scroll-mt-28 rounded-[24px] border border-black/10 bg-white p-6 sm:p-8"
          >
            <h2 className="font-[family-name:var(--font-bricolage)] text-[24px] font-bold text-[#141416]">
              Deposit and damage policy
            </h2>
            <p className="mt-2 text-[14px] leading-[1.6] text-[#5c5d63]">
              Deposits are agreed before pickup and returned immediately when
              the item comes back in the same condition recorded in the Before
              photo. Normal wear and tear is not deducted. For accidental
              damage, both sides share repair quotes using the timestamped
              handover photos as the reference.
            </p>
          </div>

          <div
            id="terms"
            className="grid scroll-mt-28 grid-cols-1 gap-4 sm:grid-cols-2"
          >
            <div className="rounded-[24px] border border-black/10 bg-white p-6">
              <h2 className="font-[family-name:var(--font-bricolage)] text-[20px] font-bold text-[#141416]">
                Terms
              </h2>
              <p className="mt-2 text-[13.5px] leading-[1.6] text-[#5c5d63]">
                Members are responsible for the accuracy of their listings,
                timely returns, and respectful communication. Keeraya connects
                neighbours and facilitates booking records.
              </p>
            </div>
            <div
              id="privacy"
              className="scroll-mt-28 rounded-[24px] border border-black/10 bg-white p-6"
            >
              <h2 className="font-[family-name:var(--font-bricolage)] text-[20px] font-bold text-[#141416]">
                Privacy
              </h2>
              <p className="mt-2 text-[13.5px] leading-[1.6] text-[#5c5d63]">
                Your email and phone are stored securely in Supabase and only
                shared as needed for account management and active bookings.
                Public item cards only display your first name and neighborhood.
              </p>
            </div>
          </div>

          <div
            id="report"
            className="scroll-mt-28 rounded-[24px] border border-black/10 bg-white p-6 sm:p-8"
          >
            <h2 className="font-[family-name:var(--font-bricolage)] text-[24px] font-bold text-[#141416]">
              Report a problem<span className="text-[#e81e1e]">.</span>
            </h2>
            <p className="mt-1.5 text-[14px] text-[#5c5d63]">
              Flag a suspicious listing, handover dispute, or bug. Reports are
              saved straight to Supabase.
            </p>
            <ReportForm />
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
