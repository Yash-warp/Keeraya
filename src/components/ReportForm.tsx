"use client";

import React, { useState } from "react";

export function ReportForm() {
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [details, setDetails] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState<{
    kind: "error" | "success";
    text: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setNotice(null);

    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          subject: subject.trim(),
          details: details.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice({
          kind: "error",
          text: data.error || "Please check your details and try again.",
        });
        return;
      }
      setEmail("");
      setSubject("");
      setDetails("");
      setNotice({
        kind: "success",
        text: "Report received. Our team will review it shortly.",
      });
    } catch {
      setNotice({
        kind: "error",
        text: "Could not submit report. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mt-5 space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="report-email"
            className="block text-[13px] font-medium text-[#141416]"
          >
            Your email (optional if logged in)
          </label>
          <input
            id="report-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="mt-1.5 h-11 w-full rounded-[12px] border border-black/15 bg-white px-3.5 text-[14px] focus:border-[#111111] focus:outline-none"
          />
        </div>
        <div>
          <label
            htmlFor="report-subject"
            className="block text-[13px] font-medium text-[#141416]"
          >
            Subject
          </label>
          <input
            id="report-subject"
            type="text"
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="e.g. Damaged return or listing issue"
            className="mt-1.5 h-11 w-full rounded-[12px] border border-black/15 bg-white px-3.5 text-[14px] focus:border-[#111111] focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="report-details"
          className="block text-[13px] font-medium text-[#141416]"
        >
          Details
        </label>
        <textarea
          id="report-details"
          rows={4}
          required
          value={details}
          onChange={(e) => setDetails(e.target.value)}
          placeholder="Include booking code (e.g. KR-4092) and what happened…"
          className="mt-1.5 w-full rounded-[12px] border border-black/15 bg-white px-3.5 py-2.5 text-[14px] focus:border-[#111111] focus:outline-none"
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
        className="inline-flex h-11 cursor-pointer items-center justify-center rounded-[14px] bg-[#111111] px-6 text-[14px] font-medium text-white hover:bg-[#2a2a2a] disabled:opacity-60"
      >
        {submitting ? "Submitting…" : "Submit report"}
      </button>
    </form>
  );
}
