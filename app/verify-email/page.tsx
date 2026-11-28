
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function VerifyEmailPage() {
  const [countdown, setCountdown] = useState(0);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (countdown <= 0) return;

    const timer = window.setTimeout(() => {
      setCountdown((current) => current - 1);
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [countdown]);

  function handleResend() {
    if (countdown > 0) return;

    // Frontend demonstration only.
    // Real verification email delivery will be connected later.
    setMessage(
      "The resend interaction is ready. Email delivery will be enabled during authentication integration."
    );
    setCountdown(30);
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
                  <rect
                    x="3"
                    y="5"
                    width="18"
                    height="14"
                    rx="2"
                  />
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

              {/* Resend verification */}
              <div className="mt-8 flex flex-col gap-4">
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={countdown > 0}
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
                    {countdown > 0
                      ? `Sent. Wait ${countdown}s`
                      : "Resend Verification Email"}
                  </span>
                </button>

                {message && (
                  <p
                    role="status"
                    className="border border-[#D8E0CD] bg-[#F3F6EF] px-3 py-3 text-xs leading-5 text-[#41493B]"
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
