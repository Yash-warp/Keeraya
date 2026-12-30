"use client";

import React, { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { getSupabasePublicEnv } from "@/lib/env";
import { getSafeRedirectPath } from "@/lib/format";
import { createClient } from "@/lib/supabase/client";

type AuthMode = "login" | "signup" | "forgot";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialMode =
    searchParams.get("mode") === "signup" ? "signup" : "login";
  const nextPath = getSafeRedirectPath(searchParams.get("next"));
  const callbackError = searchParams.get("error");

  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [fullName, setFullName] = useState("");
  const [neighborhood, setNeighborhood] = useState("Pune");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [nameError, setNameError] = useState<string | null>(null);
  const [notice, setNotice] = useState<{
    kind: "error" | "success" | "info";
    text: string;
  } | null>(
    callbackError === "auth_callback_failed"
      ? {
          kind: "error",
          text: "Could not complete sign-in. Please try again.",
        }
      : null
  );
  const [submitting, setSubmitting] = useState(false);

  const validateEmail = (value: string): string | null => {
    const trimmed = value.trim();
    if (!trimmed) return "Please enter your email address.";
    if (!EMAIL_REGEX.test(trimmed)) return "Please enter a valid email address.";
    return null;
  };

  const validatePassword = (value: string): string | null => {
    if (mode === "forgot") return null;
    if (!value) return "Please enter your password.";
    if (mode === "signup" && value.length < 6) {
      return "Password must be at least 6 characters.";
    }
    return null;
  };

  const resetMessages = () => {
    setEmailError(null);
    setPasswordError(null);
    setNameError(null);
    setNotice(null);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const nextEmailError = validateEmail(email);
    const nextPasswordError = validatePassword(password);
    const nextNameError =
      mode === "signup" && fullName.trim().length < 2
        ? "Please enter your full name."
        : null;

    setEmailError(nextEmailError);
    setPasswordError(nextPasswordError);
    setNameError(nextNameError);

    if (nextEmailError || nextPasswordError || nextNameError) {
      setNotice(null);
      return;
    }

    const { isConfigured } = getSupabasePublicEnv();
    if (!isConfigured) {
      setNotice({
        kind: "error",
        text: "Supabase env vars are missing. Check .env.local and restart the dev server.",
      });
      return;
    }

    setSubmitting(true);
    setNotice(null);

    try {
      const supabase = createClient();

      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) {
          setNotice({ kind: "error", text: error.message });
          return;
        }
        router.push(nextPath);
        router.refresh();
        return;
      }

      if (mode === "signup") {
        const origin = window.location.origin;
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: `${origin}/api/auth/callback?next=${encodeURIComponent(nextPath)}`,
            data: {
              full_name: fullName.trim(),
              neighborhood: neighborhood.trim() || "Pune",
            },
          },
        });

        if (error) {
          setNotice({ kind: "error", text: error.message });
          return;
        }

        if (data.session) {
          router.push(nextPath);
          router.refresh();
          return;
        }

        setNotice({
          kind: "success",
          text: "Account created! Check your email to confirm your address before logging in.",
        });
        setMode("login");
        setPassword("");
        return;
      }

      // Forgot password
      const origin = window.location.origin;
      const { error } = await supabase.auth.resetPasswordForEmail(
        email.trim(),
        {
          redirectTo: `${origin}/api/auth/callback?next=/reset-password`,
        }
      );

      if (error) {
        setNotice({ kind: "error", text: error.message });
        return;
      }

      setNotice({
        kind: "success",
        text: "Password reset link sent! Check your inbox.",
      });
    } catch (err) {
      setNotice({
        kind: "error",
        text: err instanceof Error ? err.message : "Something went wrong.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    resetMessages();
    const { isConfigured } = getSupabasePublicEnv();
    if (!isConfigured) {
      setNotice({
        kind: "error",
        text: "Supabase env vars are missing. Check .env.local.",
      });
      return;
    }

    setSubmitting(true);
    try {
      const supabase = createClient();
      const origin = window.location.origin;
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${origin}/api/auth/callback?next=${encodeURIComponent(nextPath)}`,
        },
      });
      if (error) {
        setNotice({ kind: "error", text: error.message });
        setSubmitting(false);
      }
    } catch (err) {
      setNotice({
        kind: "error",
        text: err instanceof Error ? err.message : "Google sign-in failed.",
      });
      setSubmitting(false);
    }
  };

  const heading =
    mode === "signup"
      ? "Join Keeraya"
      : mode === "forgot"
        ? "Reset password"
        : "Welcome back";

  return (
    <div className="w-full rounded-[24px] border border-black/10 bg-white p-7 sm:p-9">
      <h1 className="font-[family-name:var(--font-bricolage)] text-[32px] font-extrabold leading-[1.08] tracking-[-0.04em] text-[#141416] sm:text-[38px]">
        {heading}
        <span className="text-[#e81e1e]">.</span>
      </h1>
      <p className="mt-1.5 text-[13.5px] text-[#66686e]">
        {mode === "signup"
          ? "Create an account to borrow and lend with neighbours."
          : mode === "forgot"
            ? "We'll email you a secure link to set a new password."
            : "Log in to manage your requests, listings, and saved items."}
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        {mode === "signup" && (
          <>
            <div>
              <label
                htmlFor="signup-name"
                className="block text-[13px] font-medium tracking-[-0.01em] text-[#141416]"
              >
                Full name
              </label>
              <input
                id="signup-name"
                name="full_name"
                type="text"
                autoComplete="name"
                placeholder="Aarav Mehta"
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  if (nameError) setNameError(null);
                }}
                className={`mt-1.5 h-11 w-full rounded-[12px] border bg-white px-3.5 text-[14px] text-[#141416] placeholder:text-[#8c8e95] transition-colors focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-0 ${
                  nameError
                    ? "border-[#e81e1e] focus-visible:outline-[#e81e1e]"
                    : "border-black/15 hover:border-black/30 focus:border-[#111111] focus-visible:outline-[#111111]"
                }`}
              />
              {nameError && (
                <p role="alert" className="mt-1.5 text-[12.5px] font-medium text-[#e81e1e]">
                  {nameError}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="signup-neighborhood"
                className="block text-[13px] font-medium tracking-[-0.01em] text-[#141416]"
              >
                Neighborhood / Campus
              </label>
              <input
                id="signup-neighborhood"
                name="neighborhood"
                type="text"
                placeholder="Kothrud, Pune"
                value={neighborhood}
                onChange={(e) => setNeighborhood(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-[12px] border border-black/15 bg-white px-3.5 text-[14px] text-[#141416] placeholder:text-[#8c8e95] transition-colors hover:border-black/30 focus:border-[#111111] focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[#111111]"
              />
            </div>
          </>
        )}

        {/* Email Field */}
        <div>
          <label
            htmlFor="login-email"
            className="block text-[13px] font-medium tracking-[-0.01em] text-[#141416]"
          >
            Email
          </label>
          <input
            id="login-email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => {
              const nextVal = e.target.value;
              setEmail(nextVal);
              if (emailError) setEmailError(validateEmail(nextVal));
              if (notice) setNotice(null);
            }}
            aria-invalid={Boolean(emailError)}
            aria-describedby={emailError ? "login-email-error" : undefined}
            className={`mt-1.5 h-11 w-full rounded-[12px] border bg-white px-3.5 text-[14px] text-[#141416] placeholder:text-[#8c8e95] transition-colors focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-0 ${
              emailError
                ? "border-[#e81e1e] focus-visible:outline-[#e81e1e]"
                : "border-black/15 hover:border-black/30 focus:border-[#111111] focus-visible:outline-[#111111]"
            }`}
          />
          {emailError && (
            <p
              id="login-email-error"
              role="alert"
              className="mt-1.5 text-[12.5px] font-medium text-[#e81e1e]"
            >
              {emailError}
            </p>
          )}
        </div>

        {/* Password Field */}
        {mode !== "forgot" && (
          <div>
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="login-password"
                className="block text-[13px] font-medium tracking-[-0.01em] text-[#141416]"
              >
                Password
              </label>
              {mode === "login" && (
                <button
                  type="button"
                  onClick={() => {
                    resetMessages();
                    setMode("forgot");
                  }}
                  className="cursor-pointer rounded text-[12.5px] font-medium text-[#5c5d63] transition-colors hover:text-[#111111] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]"
                >
                  Forgot password?
                </button>
              )}
            </div>

            <div className="relative mt-1.5">
              <input
                id="login-password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete={
                  mode === "signup" ? "new-password" : "current-password"
                }
                placeholder={
                  mode === "signup"
                    ? "At least 6 characters"
                    : "Enter your password"
                }
                value={password}
                onChange={(e) => {
                  const nextVal = e.target.value;
                  setPassword(nextVal);
                  if (passwordError) {
                    setPasswordError(validatePassword(nextVal));
                  }
                  if (notice) setNotice(null);
                }}
                aria-invalid={Boolean(passwordError)}
                aria-describedby={
                  passwordError ? "login-password-error" : undefined
                }
                className={`h-11 w-full rounded-[12px] border bg-white pr-11 pl-3.5 text-[14px] text-[#141416] placeholder:text-[#8c8e95] transition-colors focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-0 ${
                  passwordError
                    ? "border-[#e81e1e] focus-visible:outline-[#e81e1e]"
                    : "border-black/15 hover:border-black/30 focus:border-[#111111] focus-visible:outline-[#111111]"
                }`}
              />

              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                className="absolute inset-y-0 right-1.5 my-auto flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] text-[#5c5d63] transition-colors hover:text-[#111111] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#111111]"
              >
                {showPassword ? (
                  <svg
                    width="17"
                    height="17"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                    <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
                    <path d="M1 1l22 22" />
                  </svg>
                ) : (
                  <svg
                    width="17"
                    height="17"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>

            {passwordError && (
              <p
                id="login-password-error"
                role="alert"
                className="mt-1.5 text-[12.5px] font-medium text-[#e81e1e]"
              >
                {passwordError}
              </p>
            )}
          </div>
        )}

        {/* Status Notice */}
        {notice && (
          <p
            role="status"
            aria-live="polite"
            className={`rounded-[12px] border px-3.5 py-2.5 text-[12.5px] ${
              notice.kind === "error"
                ? "border-[#e81e1e]/30 bg-[#FFF5F5] text-[#b91c1c]"
                : notice.kind === "success"
                  ? "border-[#156f42]/25 bg-[#E8F8F0] text-[#156f42]"
                  : "border-black/10 bg-[#FAFAFA] text-[#4b4c52]"
            }`}
          >
            {notice.text}
          </p>
        )}

        {/* Primary Flat Dark Button */}
        <button
          type="submit"
          disabled={submitting}
          className="flex h-11 w-full cursor-pointer items-center justify-center rounded-[14px] bg-[#111111] px-5 text-[14px] font-medium tracking-[-0.01em] text-white transition-colors duration-150 hover:bg-[#2a2a2a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111] disabled:cursor-not-allowed disabled:opacity-65"
        >
          {submitting
            ? "Please wait…"
            : mode === "signup"
              ? "Create account"
              : mode === "forgot"
                ? "Send reset link"
                : "Log in"}
        </button>

        {mode !== "forgot" && (
          <>
            {/* Divider */}
            <div className="relative flex items-center py-0.5">
              <span className="h-px flex-1 bg-black/10" aria-hidden="true" />
              <span className="px-3 text-[12px] font-medium text-[#76787e]">
                or
              </span>
              <span className="h-px flex-1 bg-black/10" aria-hidden="true" />
            </div>

            {/* Secondary Flat Google Button */}
            <button
              type="button"
              disabled={submitting}
              onClick={handleGoogleLogin}
              className="flex h-11 w-full cursor-pointer items-center justify-center gap-2.5 rounded-[14px] border border-black/15 bg-white px-5 text-[14px] font-medium tracking-[-0.01em] text-[#141416] transition-colors duration-150 hover:border-black/25 hover:bg-[#f4f4f5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111] disabled:opacity-65"
            >
              <svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                />
              </svg>
              <span>Continue with Google</span>
            </button>
          </>
        )}
      </form>

      {/* Mode Switch Prompt */}
      <p className="mt-6 text-center text-[13.5px] text-[#5c5d63]">
        {mode === "login" ? (
          <>
            New here?{" "}
            <button
              type="button"
              onClick={() => {
                resetMessages();
                setMode("signup");
              }}
              className="cursor-pointer rounded font-medium text-[#141416] underline decoration-black/25 underline-offset-4 transition-colors hover:text-[#e81e1e] hover:decoration-[#e81e1e]"
            >
              Sign up
            </button>
          </>
        ) : (
          <>
            Already have an account?{" "}
            <button
              type="button"
              onClick={() => {
                resetMessages();
                setMode("login");
              }}
              className="cursor-pointer rounded font-medium text-[#141416] underline decoration-black/25 underline-offset-4 transition-colors hover:text-[#e81e1e] hover:decoration-[#e81e1e]"
            >
              Log in
            </button>
          </>
        )}
      </p>
    </div>
  );
}
