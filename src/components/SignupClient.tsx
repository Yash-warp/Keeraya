"use client";

import React, { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ComingSoonView } from "./ComingSoonView";
import { getSafeNextUrl, useAuth } from "@/lib/auth";

export function SignupClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isLoggedIn } = useAuth();

  const loggedInOverride = searchParams.get("loggedin") === "1";
  const rawNext = searchParams.get("next");
  const safeNext = getSafeNextUrl(rawNext, "/browse");

  useEffect(() => {
    if (isLoggedIn || loggedInOverride) {
      router.replace("/browse");
    }
  }, [isLoggedIn, loggedInOverride, router]);

  if (isLoggedIn || loggedInOverride) {
    return null;
  }

  return (
    <ComingSoonView
      title="Create your account"
      description="New neighbour sign-ups are opening soon. You can already explore listings or log in with an existing account."
      secondaryLink={{
        label: "Log in instead",
        href: rawNext ? `/login?next=${encodeURIComponent(safeNext)}` : "/login",
      }}
    />
  );
}
