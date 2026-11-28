
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";

function ArrowIcon({ direction = "right" }: { direction?: "right" | "left" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      aria-hidden="true"
    >
      {direction === "right" ? (
        <path d="M4 12h15M13 6l6 6-6 6" />
      ) : (
        <path d="M20 12H5m6 6-6-6 6-6" />
      )}
    </svg>
  );
}

function RefreshIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      aria-hidden="true"
    >
      <path d="M20 7v5h-5M4 17v-5h5" />
      <path d="M5.6 9A7 7 0 0118 6l2 6M4 12l2 6a7 7 0 0012.4-3" />
    </svg>
  );
}

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
  }

  function handleSendAgain() {
    setSubmitted(false);
  }

  return (
    <main className="min-h-screen w-full bg-[#FEF9EF] text-[#1D1C16]">
      <div className="grid min-h-screen w-full grid-cols-1 bg-[#FEF9EF] lg:grid-cols-12">
        {/* Left pane: 5 columns */}
        <section className="z-10 flex min-h-screen flex-col justify-between bg-[#FEF9EF] px-6 py-10 sm:px-12 lg:col-span-5 lg:px-16 lg:py-16">
          {/* Brand */}
          <div className="flex items-center">
            <Link
              href="/"
              aria-label="Dresswell home"
              className="font-heading text-2xl tracking-tight text-[#151715]"
            >
              Dresswell
            </Link>
          </div>

          {/* Main content */}
          <div className="my-auto mx-auto w-full max-w-md py-12 lg:mx-0">
            {!submitted ? (
              <div>
                <div className="mb-8 space-y-3">
                  <h1 className="font-heading text-[32px] font-normal leading-tight tracking-tight text-[#151715] sm:text-[36px]">
                    Forgot your password?
                  </h1>

                  <p className="max-w-md text-[13px] leading-[20px] text-[#444844]">
                    Enter your email address to receive instructions to reset
                    your password.
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <label
                      htmlFor="recovery-email"
                      className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-[#444844]"
                    >
                      Email Address
                    </label>

                    <input
                      id="recovery-email"
                      name="email"
                      type="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder="name@domain.com"
                      autoComplete="email"
                      required
                      className="h-[44px] w-full rounded-[3px] border border-[#DCD7CE] bg-white px-3 text-[12px] text-[#151715] outline-none transition-colors placeholder:text-[#A9AAA5] focus:border-[#292B29]"
                    />
                  </div>

                  <div className="pt-1">
                    <button
                      type="submit"
                      className="flex w-full items-center justify-center gap-2 rounded-[3px] bg-[#292B29] px-6 py-[13px] text-[10px] font-semibold uppercase tracking-[0.13em] text-white transition-colors hover:bg-[#596152] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#596152] focus-visible:ring-offset-2"
                    >
                      <span>Send Reset Link</span>
                      <ArrowIcon />
                    </button>
                  </div>
                </form>

                <div className="mt-8 pt-4">
                  <Link
                    href="/sign-in"
                    className="inline-flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.12em] text-[#444844] transition-colors hover:text-[#151715]"
                  >
                    <ArrowIcon direction="left" />
                    <span>Back to Sign In</span>
                  </Link>
                </div>
              </div>
            ) : (
              <div className="space-y-6 rounded-[4px] border border-[#DCD7CE] bg-white p-6 sm:p-8">
                <div className="space-y-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F3F6EF] text-[#596152]">
                    <svg
                      viewBox="0 0 24 24"
                      className="h-5 w-5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      aria-hidden="true"
                    >
                      <rect x="3" y="5" width="18" height="14" rx="2" />
                      <path d="m4 7 8 6 8-6" />
                    </svg>
                  </div>

                  <h2 className="font-heading text-[28px] font-normal leading-tight text-[#151715]">
                    Check your inbox.
                  </h2>

                  <p className="text-[13px] leading-6 text-[#444844]">
                    If an account exists for this email address, you&apos;ll
                    receive instructions to reset your password.
                  </p>

                  <p className="break-all text-[12px] text-[#596152]">
                    {email}
                  </p>
                </div>

                <div className="flex flex-col gap-4 pt-2">
                  <button
                    type="button"
                    onClick={handleSendAgain}
                    className="flex w-full items-center justify-center gap-2 rounded-[3px] border border-[#DCD7CE] px-6 py-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#292B29] transition-colors hover:bg-[#EDE8DE]"
                  >
                    <RefreshIcon />
                    <span>Send Again</span>
                  </button>

                  <Link
                    href="/sign-in"
                    className="inline-flex items-center justify-center gap-2 py-2 text-[10px] font-medium uppercase tracking-[0.12em] text-[#444844] transition-colors hover:text-[#151715]"
                  >
                    <ArrowIcon direction="left" />
                    <span>Back to Sign In</span>
                  </Link>
                </div>
              </div>
            )}
          </div>

          <div className="h-2" />
        </section>

        {/* Right pane: 7 columns */}
        <section
          aria-label="Dresswell menswear editorial"
          className="relative hidden min-h-screen overflow-hidden bg-[#EDE8DE] lg:col-span-7 lg:block"
        >
          <img
            src="/images/auth/forgot-password-editorial.webp"
            alt="Gentleman wearing a beige blazer and dark trousers in a bright architectural studio"
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
        </section>
      </div>
    </main>
  );
}
