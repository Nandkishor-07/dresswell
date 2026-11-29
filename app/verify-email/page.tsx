
"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";

function subscribeToPendingEmail(callback: () => void) {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

function getPendingEmail() {
  try {
    return sessionStorage.getItem("dresswell.pendingVerificationEmail") ?? "";
  } catch {
    return "";
  }
}

function getServerPendingEmail() {
  return "";
}

export default function VerifyEmailPage() {
  const pendingEmail = useSyncExternalStore(
    subscribeToPendingEmail,
    getPendingEmail,
    getServerPendingEmail
  );
  const [emailOverride, setEmailOverride] = useState<string | null>(null);
  const email = emailOverride ?? pendingEmail;
  const [countdown, setCountdown] = useState(0);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">(
    "success"
  );
  const [isSending, setIsSending] = useState(false);

  // Resend cooldown.
  useEffect(() => {
    if (countdown <= 0) return;

    const timer = window.setTimeout(() => {
      setCountdown((current) => current - 1);
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [countdown]);

  async function handleResend() {
    if (countdown > 0 || isSending) return;

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) {
      setMessage("Please enter the email address you registered with.");
      setMessageType("error");
      return;
    }

    setIsSending(true);
    setMessage("");

    try {
      const response = await fetch("/api/v1/auth/resend-verification", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: normalizedEmail,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setMessage(
          data.message ||
            "Unable to send the verification email. Please try again later."
        );
        setMessageType("error");
        return;
      }

      setMessage(
        "If an unverified account exists for this email, a verification email will be sent. Please check your inbox and spam folder."
      );
      setMessageType("success");
      setCountdown(30);
    } catch (error) {
      console.error("Resend verification request failed:", error);

      setMessage(
        "Unable to connect to Dresswell. Please check your internet connection and try again."
      );
      setMessageType("error");
    } finally {
      setIsSending(false);
    }
  }

  return (
    <main className="min-h-screen w-full bg-[#FEF9EF] text-[#1D1C16]">
      <div className="grid min-h-screen w-full grid-cols-1 bg-[#FEF9EF] lg:grid-cols-12">
        {/* Left pane: 5 columns */}
        <section className="z-10 flex min-h-screen flex-col justify-between bg-[#FEF9EF] px-6 py-8 sm:px-10 lg:col-span-5 lg:px-14 lg:py-12 xl:px-16">
          {/* Brand */}
          <div className="flex items-center">
            <Link
              href="/"
              aria-label="Dresswell home"
              className="font-body text-[18px] font-medium tracking-[0.18em] text-[#151715]"
            >
              DRESSWELL
            </Link>
          </div>

          {/* Verification content */}
          <div className="my-auto w-full py-12 lg:py-10">
            <div className="w-full max-w-md">
              {/* Email icon */}
              <div className="mb-8 flex h-12 w-12 items-center justify-center rounded-xl bg-[#EDE8DE] text-[#292B29]">
                <svg
                  viewBox="0 0 24 24"
                  className="h-6 w-6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  aria-hidden="true"
                >
                  <rect x="3" y="5" width="18" height="14" rx="2" />
                  <path d="m4 7 8 6 8-6" />
                </svg>
              </div>

              <h1 className="font-heading text-[38px] font-normal leading-[1.08] tracking-tight text-[#151715] sm:text-[46px]">
                Verify your email.
              </h1>

              <p className="mt-4 max-w-md text-[15px] leading-6 text-[#444844]">
                Check your inbox for the verification link to complete your
                registration.
              </p>

              {/* Registered email */}
              <div className="mt-7">
                <label
                  htmlFor="verification-email"
                  className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.12em] text-[#444844]"
                >
                  Email Address
                </label>

                <input
                  id="verification-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmailOverride(event.target.value)}
                  placeholder="name@domain.com"
                  className="h-[46px] w-full rounded-[4px] border border-[#DCD7CE] bg-white px-3 text-[13px] text-[#151715] shadow-sm outline-none transition-colors placeholder:text-[#B8B8B3] focus:border-[#596152]"
                />
              </div>

              {/* Resend verification */}
              <div className="mt-5 flex flex-col gap-4">
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={countdown > 0 || isSending}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#292B29] px-6 py-3.5 text-[13px] font-medium uppercase tracking-[0.08em] text-white shadow-sm transition-colors duration-200 hover:bg-[#596152] disabled:cursor-not-allowed disabled:opacity-70"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="h-[18px] w-[18px]"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    aria-hidden="true"
                  >
                    <path d="M20 7v5h-5" />
                    <path d="M19 12a7 7 0 10.2 2" />
                  </svg>

                  <span>
                    {isSending
                      ? "Sending..."
                      : countdown > 0
                        ? `Wait ${countdown}s`
                        : "Resend Verification Email"}
                  </span>
                </button>

                {message && (
                  <p
                    role="status"
                    aria-live="polite"
                    className={`border px-3 py-3 text-xs leading-5 ${
                      messageType === "success"
                        ? "border-[#D8E0CD] bg-[#F3F6EF] text-[#41493B]"
                        : "border-red-200 bg-red-50 text-red-700"
                    }`}
                  >
                    {message}
                  </p>
                )}

                <Link
                  href="/forgot-password"
                  className="py-1 text-center text-[13px] text-[#757874] transition-colors hover:text-[#151715]"
                >
                  Forgot or need to set a new password?
                </Link>
              </div>
            </div>
          </div>

          {/* Back to sign in */}
          <div className="pt-6">
            <Link
              href="/sign-in"
              className="inline-flex items-center gap-3 text-[14px] font-medium tracking-[0.04em] text-[#444844] transition-colors hover:text-[#151715]"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-[18px] w-[18px]"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                aria-hidden="true"
              >
                <path d="M20 12H5m6 6-6-6 6-6" />
              </svg>
              <span>Back to Sign In</span>
            </Link>
          </div>
        </section>

        {/* Right pane: 7 columns */}
        <section
          aria-label="Dresswell editorial photograph"
          className="relative hidden min-h-screen overflow-hidden bg-[#292B29] lg:col-span-7 lg:block"
        >
          <img
            src="/images/auth/verify-email-editorial.webp"
            alt="Gentleman in a black tuxedo relaxing in a warm, elegant private members club"
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
        </section>
      </div>
    </main>
  );
}
