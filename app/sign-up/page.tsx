"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

function VisibilityIcon({ visible }: { visible: boolean }) {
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

function ArrowIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-[18px] w-[18px]"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      aria-hidden="true"
    >
      <path d="M4 12h15M13 6l6 6-6 6" />
    </svg>
  );
}

export default function SignUpPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"error" | "info" | "success">(
    "error",
  );

  const [isSubmitting, setIsSubmitting] = useState(false);

  const hasMinimumLength = password.length >= 8;
  const hasNumber = /\d/.test(password);

  const passwordStrength = !password
    ? 0
    : hasMinimumLength && hasNumber
      ? 3
      : hasMinimumLength || hasNumber
        ? 2
        : 1;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    if (isSubmitting) return;

    if (!hasMinimumLength || !hasNumber) {
      setMessage("Password must contain at least 8 characters and 1 numeral.");
      setMessageType("error");
      return;
    }

    if (password !== confirmPassword) {
      setMessage("Your passwords do not match.");
      setMessageType("error");
      return;
    }

    if (!agreedToTerms) {
      setMessage("Please agree to the Terms of Service and Privacy Policy.");
      setMessageType("error");
      return;
    }

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim();

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/v1/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await response.json();

      const normalizedEmail = email.trim().toLowerCase();

      // The backend may create the account successfully but fail to
      // deliver the initial verification email.
      if (data.accountCreated === true) {
        sessionStorage.setItem(
          "dresswell.pendingVerificationEmail",
          normalizedEmail,
        );

        router.push("/verify-email");
        return;
      }

      if (!response.ok) {
        setMessage(
          data.message || "Unable to create your account. Please try again.",
        );
        setMessageType("error");
        return;
      }

      // Preserve the email for the verification page.
      sessionStorage.setItem(
        "dresswell.pendingVerificationEmail",
        normalizedEmail,
      );

      router.push("/verify-email");
      return;

      if (!response.ok) {
        setMessage(
          data.message || "Unable to create your account. Please try again.",
        );

        setMessageType(data.accountCreated ? "info" : "error");
        return;
      }

      setMessage(
        data.message ||
          "Your account has been created. Please check your email to verify your account.",
      );

      setMessageType("success");
      setPassword("");
      setConfirmPassword("");
      setAgreedToTerms(false);
    } catch (error) {
      console.error("Registration request failed:", error);

      setMessage(
        "Unable to connect to Dresswell. Please check your internet connection and try again.",
      );

      setMessageType("error");
    } finally {
      setIsSubmitting(false);
    }
  }

  const strengthBarClass = (index: number) => {
    if (passwordStrength === 0 || index > passwordStrength) {
      return "bg-[#E7E2D9]";
    }

    return passwordStrength === 3 ? "bg-[#596152]" : "bg-[#A58E72]";
  };

  return (
    <main className="min-h-screen w-full bg-[#FEF9EF] text-[#1D1C16]">
      <div className="flex min-h-screen w-full flex-col bg-[#FEF9EF] lg:flex-row">
        {/* Left pane: signup form */}
        <section className="flex w-full flex-col justify-between px-6 py-8 sm:px-12 md:px-16 lg:w-1/2 lg:px-20 xl:px-24">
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

          {/* Form */}
          <div className="my-auto mx-auto w-full max-w-md py-10 lg:mx-0">
            <div className="mb-10">
              <h1 className="font-heading text-[32px] leading-tight tracking-tight text-[#151715] sm:text-[40px]">
                Create your account.
              </h1>

              <p className="mt-3 text-[13px] leading-6 text-[#444844]">
                Start creating outfits that reflect your personal style.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Email */}
              <div className="space-y-2">
                <label
                  htmlFor="email"
                  className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-[#444844]"
                >
                  Email Address
                </label>

                <div className="relative">
                  <input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="name@domain.com"
                    autoComplete="email"
                    required
                    disabled={isSubmitting}
                    className="h-[42px] w-full rounded-[4px] border border-[#DCD7CE] bg-white px-3 text-[13px] text-[#151715] shadow-sm outline-none transition-colors placeholder:text-[#B8B8B3] focus:border-[#596152] focus:bg-white disabled:opacity-60"
                  />

                  <span
                    className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[#A9AAA5]"
                    aria-hidden="true"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className="h-[17px] w-[17px]"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                    >
                      <circle cx="12" cy="12" r="9" />
                      <path d="M15.5 12v1.5a1.5 1.5 0 003 0V12a6.5 6.5 0 10-2 4.7" />
                      <circle cx="12" cy="12" r="2.5" />
                    </svg>
                  </span>
                </div>
              </div>

              {/* Password */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-3">
                  <label
                    htmlFor="password"
                    className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-[#444844]"
                  >
                    Password
                  </label>

                  <span className="text-[9px] font-medium tracking-[0.06em] text-[#596152]">
                    Min. 8 chars, 1 numeral
                  </span>
                </div>

                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••••••"
                    autoComplete="new-password"
                    required
                    minLength={8}
                    value={password}
                    disabled={isSubmitting}
                    onChange={(event) => {
                      setPassword(event.target.value);
                      setMessage("");
                    }}
                    className="h-[42px] w-full rounded-[4px] border border-[#DCD7CE] bg-white px-3 pr-12 text-[13px] text-[#151715] shadow-sm outline-none transition-colors placeholder:text-[#B8B8B3] focus:border-[#596152] focus:bg-white disabled:opacity-60"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((current) => !current)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A9AAA5] transition-colors hover:text-[#151715]"
                  >
                    <VisibilityIcon visible={showPassword} />
                  </button>
                </div>

                {/* Password strength indicator */}
                <div
                  className="flex h-[3px] gap-1 pt-1"
                  aria-label={`Password strength: ${passwordStrength} out of 3`}
                >
                  {[1, 2, 3].map((bar) => (
                    <span
                      key={bar}
                      className={`h-[3px] flex-1 transition-colors duration-300 ${strengthBarClass(bar)}`}
                    />
                  ))}
                </div>
              </div>

              {/* Confirm password */}
              <div className="space-y-2">
                <label
                  htmlFor="confirm-password"
                  className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-[#444844]"
                >
                  Confirm Password
                </label>

                <div className="relative">
                  <input
                    id="confirm-password"
                    name="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="••••••••••••"
                    autoComplete="new-password"
                    required
                    minLength={8}
                    value={confirmPassword}
                    disabled={isSubmitting}
                    onChange={(event) => {
                      setConfirmPassword(event.target.value);
                      setMessage("");
                    }}
                    className="h-[42px] w-full rounded-[4px] border border-[#DCD7CE] bg-white px-3 pr-12 text-[13px] text-[#151715] shadow-sm outline-none transition-colors placeholder:text-[#B8B8B3] focus:border-[#596152] focus:bg-white disabled:opacity-60"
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
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A9AAA5] transition-colors hover:text-[#151715]"
                  >
                    <VisibilityIcon visible={showConfirmPassword} />
                  </button>
                </div>
              </div>

              {/* Terms and privacy */}
              <div className="pt-1">
                <label className="flex cursor-pointer items-start gap-3">
                  <input
                    type="checkbox"
                    checked={agreedToTerms}
                    disabled={isSubmitting}
                    onChange={(event) => {
                      setAgreedToTerms(event.target.checked);
                      setMessage("");
                    }}
                    className="mt-[3px] h-[13px] w-[13px] shrink-0 cursor-pointer accent-[#292B29]"
                  />

                  <span className="text-[10px] leading-[18px] text-[#444844]">
                    By continuing, you agree to Dresswell’s{" "}
                    <Link
                      href="/terms"
                      className="text-[#151715] underline underline-offset-4 hover:text-[#596152]"
                    >
                      Terms of Service
                    </Link>{" "}
                    and{" "}
                    <Link
                      href="/privacy"
                      className="text-[#151715] underline underline-offset-4 hover:text-[#596152]"
                    >
                      Privacy Policy
                    </Link>
                    .
                  </span>
                </label>
              </div>

              {/* Validation / status */}
              {message && (
                <p
                  role="status"
                  aria-live="polite"
                  className={`border px-3 py-2.5 text-xs leading-5 ${
                    messageType === "error"
                      ? "border-red-200 bg-red-50 text-red-700"
                      : messageType === "success"
                        ? "border-[#D8E0CD] bg-[#F3F6EF] text-[#41493B]"
                        : "border-[#E5DCCB] bg-[#F8F4EC] text-[#66583F]"
                  }`}
                >
                  {message}
                </p>
              )}

              {/* Submit */}
              <div className="pt-1">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex w-full items-center justify-center gap-3 rounded-[4px] bg-[#292B29] px-6 py-[14px] text-[10px] font-semibold uppercase tracking-[0.12em] text-white shadow-md transition-colors duration-300 hover:bg-[#596152] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#596152] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <span>
                    {isSubmitting ? "Creating Account..." : "Create Account"}
                  </span>

                  {!isSubmitting && <ArrowIcon />}
                </button>
              </div>
            </form>

            {/* Login navigation */}
            <p className="mt-6 text-center text-[11px] leading-5 text-[#444844]">
              Already have an account?{" "}
              <Link
                href="/sign-in"
                className="ml-1 font-medium text-[#151715] underline underline-offset-4 transition-colors hover:text-[#596152]"
              >
                Sign In
              </Link>
            </p>
          </div>

          {/* Bottom spacing */}
          <div className="h-2" />
        </section>

        {/* Right pane: editorial photograph */}
        <section
          aria-label="Dresswell menswear editorial"
          className="relative hidden min-h-screen w-full overflow-hidden bg-[#EDE8DE] lg:block lg:w-1/2"
        >
          <img
            src="/images/auth/signup-editorial.webp"
            alt="Gentleman wearing an ivory overcoat and taupe knitwear while walking through a modern city street"
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
        </section>
      </div>
    </main>
  );
}
