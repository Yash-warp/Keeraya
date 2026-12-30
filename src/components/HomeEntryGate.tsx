"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { HOME_VISITED_KEY, INTERNAL_ORIGIN_KEY } from "@/lib/auth";

export function HomeEntryGate() {
  const searchParams = useSearchParams();

  useEffect(() => {
    // Handle soft Next.js navigation (e.g. clicking logo "/?home=1") cleanly
    if (searchParams.get("home") === "1") {
      const nextParams = new URLSearchParams(searchParams.toString());
      nextParams.delete("home");
      const qs = nextParams.toString();
      const cleanUrl =
        window.location.pathname +
        (qs ? `?${qs}` : "") +
        window.location.hash;
      window.history.replaceState(null, "", cleanUrl);
    }

    try {
      window.sessionStorage.setItem(HOME_VISITED_KEY, "1");
      window.sessionStorage.setItem(INTERNAL_ORIGIN_KEY, "1");
    } catch {
      // Ignore storage access errors
    }
  }, [searchParams]);

  return null;
}
