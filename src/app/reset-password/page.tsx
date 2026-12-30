"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState<{
    kind: "error" | "success";
    text: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      setNotice({
        kind: "error",
        text: "Password must be at least 6 characters.",
      });
      return;
    }
    if (password !== confirmPassword) {
      setNotice({ kind: "error", text: "Passwords do not match." });
      return;
    }

    setSubmitting(true);
    setNotice(null);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({ password });
      if (error) {
        setNotice({ kind: "error", text: error.message });
        return;
      }
      setNotice({
        kind: "success",
        text: "Password updated! Redirecting to your dashboard…",
      });
      setTimeout(() => {
        router.push("/dashboard");
        router.refresh();
      }, 900);
    } catch (err) {
      setNotice({
        kind: "error",
        text: err instanceof Error ? err.message : "Could not update password.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main
      className="flex min-h-screen w-full items-center justify-center px-5 py-12"
      style={{
        backgroundColor: "#FAFAFA",
        backgroundImage:
          "linear-gradient(to right, rgba(0, 0, 0, 0.032) 1px, transparent 1px), linear-gradient(to bottom, rgba(0, 0, 0, 0.032) 1px, transparent 1px)",
        backgroundSize: "68px 68px",
      }}
    >
      <div className="w-full max-w-[420px] rounded-[24px] border border-black/10 bg-white p-7 sm:p-9">
        <Link
          href="/"
          className="text-[17px] font-semibold tracking-[-0.025em] text-[#141416]"
        >
          K<span className="text-[#e81e1e]">ee</span>raya
        </Link>

        <h1 className="mt-5 font-[family-name:var(--font-bricolage)] text-[30px] font-extrabold leading-[1.08] tracking-[-0.04em] text-[#141416]">
          Set a new password<span className="text-[#e81e1e]">.</span>
        </h1>
        <p className="mt-1.5 text-[13.5px] text-[#66686e]">
          Choose a strong password for your Keeraya account.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="new-password"
              className="block text-[13px] font-medium text-[#141416]"
            >
              New password
            </label>
            <input
              id="new-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="mt-1.5 h-11 w-full rounded-[12px] border border-black/15 bg-white px-3.5 text-[14px] text-[#141416] placeholder:text-[#8c8e95] focus:border-[#111111] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="confirm-password"
              className="block text-[13px] font-medium text-[#141416]"
            >
              Confirm password
            </label>
            <input
              id="confirm-password"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter password"
              className="mt-1.5 h-11 w-full rounded-[12px] border border-black/15 bg-white px-3.5 text-[14px] text-[#141416] placeholder:text-[#8c8e95] focus:border-[#111111] focus:outline-none"
            />
          </div>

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

          <button
            type="submit"
            disabled={submitting}
            className="flex h-11 w-full cursor-pointer items-center justify-center rounded-[14px] bg-[#111111] text-[14px] font-medium text-white transition-colors hover:bg-[#2a2a2a] disabled:opacity-65"
          >
            {submitting ? "Updating…" : "Update password"}
          </button>
        </form>
      </div>
    </main>
  );
}
