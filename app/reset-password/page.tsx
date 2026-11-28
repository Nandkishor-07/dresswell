
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";

function EyeIcon({ visible }: { visible: boolean }) {
  return visible ? (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
    >
      <path d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8" />
      <path d="M9.9 5.2A10.8 10.8 0 0112 5c5 0 8.5 4.5 9.5 7-.4 1-1.3 2.3-2.6 3.5M6.2 6.2C4.1 7.5 2.9 9.5 2.5 12c.6 1.5 3.8 7 9.5 7 1.3 0 2.5-.3 3.5-.8" />
    </svg>
  ) : (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
    >
      <path d="M2.5 12s3.5-7 9.5-7 9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function Requirement({
  valid,
  children,
}: {
  valid: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`flex items-center gap-2 transition-colors ${
        valid ? "text-[#596152]" : "text-[#73766F]"
      }`}
    >
      <svg
        viewBox="0 0 16 16"
        className="h-3.5 w-3.5 shrink-0"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        aria-hidden="true"
      >
        {valid ? (
          <path d="m3 8 3 3 7-7" />
        ) : (
          <circle cx="8" cy="8" r="5.5" />
        )}
      </svg>

      <span className="text-[11px] font-medium uppercase tracking-[0.09em]">
        {children}
      </span>
    </div>
  );
}

export default function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [message, setMessage] = useState("");

  const hasMinimumLength = password.length >= 8;
  const hasNumber = /\d/.test(password);

  const passwordsMatch =
    confirmPassword.length > 0 && password === confirmPassword;

  const isValid =
    hasMinimumLength &&
    hasNumber &&
    passwordsMatch;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!hasMinimumLength || !hasNumber) {
      setMessage("Please meet all password requirements.");
      return;
    }

    if (!passwordsMatch) {
      setMessage("Your passwords do not match. Please try again.");
      return;
    }

    // Frontend demonstration only.
    // Real token validation and password updating will be integrated later.
    setMessage(
      "Your password meets all requirements. Secure password updating will be enabled during authentication integration."
    );
  }

  return (
    <main className="min-h-screen w-full bg-[#FEF9EF] text-[#1D1C16]">
      <div className="flex min-h-screen w-full flex-col bg-[#FEF9EF] lg:flex-row">

        {/* LEFT PANEL */}
        <section className="z-10 flex min-h-screen w-full flex-col justify-between bg-[#FEF9EF] px-6 py-8 sm:px-12 md:px-16 lg:w-[42%] lg:px-16 lg:py-10 xl:px-20">

          {/* BRAND */}
          <div>
            <Link
              href="/"
              aria-label="Dresswell home"
              className="font-heading text-[20px] tracking-tight text-[#151715]"
            >
              Dresswell
            </Link>
          </div>

          {/* FORM CONTENT */}
          <div className="mx-auto my-auto w-full max-w-lg py-8 lg:py-6">

            {/* HEADING */}
            <div className="mb-7">
              <h1 className="font-heading text-[38px] font-normal leading-[1.12] tracking-tight text-[#151715] sm:text-[44px]">
                New password.
              </h1>

              <p className="mt-3 text-[14px] leading-6 text-[#596152]">
                Choose a secure password to access your account.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">

              {/* NEW PASSWORD */}
              <div>
                <label
                  htmlFor="new-password"
                  className="mb-2.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#151715]"
                >
                  New Password
                </label>

                <div className="relative rounded-[4px] border border-[#E5DFD5] bg-white shadow-sm transition-colors focus-within:border-[#A58B68]">
                  <input
                    id="new-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value);
                      setMessage("");
                    }}
                    placeholder="Enter your new password"
                    autoComplete="new-password"
                    required
                    className="h-[58px] w-full rounded-[4px] bg-transparent px-5 pr-14 text-[14px] text-[#151715] outline-none placeholder:text-[#96958F]"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((current) => !current)}
                    aria-label={
                      showPassword ? "Hide new password" : "Show new password"
                    }
                    className="absolute inset-y-0 right-0 flex items-center px-4 text-[#73766F] transition-colors hover:text-[#151715]"
                  >
                    <EyeIcon visible={showPassword} />
                  </button>
                </div>
              </div>

              {/* PASSWORD REQUIREMENTS */}
              <div className="space-y-2.5 py-1">
                <Requirement valid={hasMinimumLength}>
                  At least 8 characters
                </Requirement>

                <Requirement valid={hasNumber}>
                  At least one numeral
                </Requirement>
              </div>

              {/* CONFIRM PASSWORD */}
              <div>
                <label
                  htmlFor="confirm-password"
                  className="mb-2.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#151715]"
                >
                  Confirm New Password
                </label>

                <div className="relative rounded-[4px] border border-[#E5DFD5] bg-white shadow-sm transition-colors focus-within:border-[#A58B68]">
                  <input
                    id="confirm-password"
                    name="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(event) => {
                      setConfirmPassword(event.target.value);
                      setMessage("");
                    }}
                    placeholder="Re-enter your new password"
                    autoComplete="new-password"
                    required
                    className="h-[58px] w-full rounded-[4px] bg-transparent px-5 pr-14 text-[14px] text-[#151715] outline-none placeholder:text-[#96958F]"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword((current) => !current)
                    }
                    aria-label={
                      showConfirmPassword
                        ? "Hide confirm password"
                        : "Show confirm password"
                    }
                    className="absolute inset-y-0 right-0 flex items-center px-4 text-[#73766F] transition-colors hover:text-[#151715]"
                  >
                    <EyeIcon visible={showConfirmPassword} />
                  </button>
                </div>

                {confirmPassword.length > 0 && (
                  <p
                    className={`mt-2 text-[12px] ${
                      passwordsMatch
                        ? "text-[#596152]"
                        : "text-[#BA1A1A]"
                    }`}
                  >
                    {passwordsMatch
                      ? "Passwords match"
                      : "Passwords do not match"}
                  </p>
                )}
              </div>

              {/* FEEDBACK */}
              {message && (
                <p
                  role="status"
                  className="border border-[#DCD7CE] bg-[#F8F3EA] px-4 py-3 text-[12px] leading-5 text-[#444844]"
                >
                  {message}
                </p>
              )}

              {/* RESET BUTTON */}
              <button
                type="submit"
                disabled={!isValid}
                className="mt-2 flex h-[60px] w-full items-center justify-center rounded-[4px] bg-[#292B29] px-6 text-[12px] font-semibold uppercase tracking-[0.13em] text-white shadow-sm transition-colors duration-200 hover:bg-[#596152] disabled:cursor-not-allowed disabled:bg-[#77766F] disabled:opacity-100"
              >
                Reset Password
              </button>
            </form>

            {/* BACK TO SIGN IN */}
            <div className="mt-7 text-center">
              <Link
                href="/sign-in"
                className="inline-flex items-center gap-2 text-[12px] font-medium uppercase tracking-[0.12em] text-[#596152] transition-colors hover:text-[#151715]"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  aria-hidden="true"
                >
                  <path d="M20 12H5m6 6-6-6 6-6" />
                </svg>

                Back to Sign In
              </Link>
            </div>
          </div>

          <div className="h-2" />
        </section>

        {/* RIGHT PANEL - CENTERED EDITORIAL IMAGE */}
        <section
          aria-label="Dresswell editorial menswear"
          className="relative hidden min-h-screen w-full overflow-hidden bg-[#EDE8DE] lg:block lg:w-[58%]"
        >
          <img
            src="/images/auth/reset-password-editorial.webp"
            alt="Gentleman wearing a taupe blazer, white shirt and charcoal trousers in a bright modern design studio"
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
        </section>

      </div>
    </main>
  );
}
