
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";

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

export default function SignInPage() {
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"error" | "success">("error");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) return;

    setMessage("");
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);

    const email = String(formData.get("email") ?? "")
      .trim()
      .toLowerCase();

    const password = String(formData.get("password") ?? "");

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
        redirectTo: "/discover",
      });

      if (!result || result.error || !result.ok) {
        setMessage(
          "Unable to sign in. Check your email and password, and make sure your email is verified."
        );
        setMessageType("error");
        return;
      }

      setMessage("Login successful. Redirecting...");
      setMessageType("success");

      router.replace(result.url || "/discover");
      router.refresh();
    } catch (error) {
      console.error("Sign-in error:", error);

      setMessage("Something went wrong. Please try again later.");
      setMessageType("error");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen w-full bg-[#FEF9EF] text-[#1D1C16]">
      <div className="flex min-h-screen w-full flex-col bg-[#FEF9EF] lg:flex-row">
        {/* Left pane: login form */}
        <section className="z-10 flex w-full flex-col justify-between bg-[#FEF9EF] px-6 py-10 sm:px-12 md:px-16 lg:w-1/2 lg:px-20 lg:py-16 xl:px-24">
          {/* Brand */}
          <div className="flex w-full items-center justify-between">
            <Link
              href="/"
              aria-label="Dresswell home"
              className="font-heading text-2xl tracking-tight text-[#151715]"
            >
              Dresswell
            </Link>
          </div>

          {/* Form content */}
          <div className="my-auto mx-auto w-full max-w-md py-12 lg:mx-0 lg:py-8">
            <div className="mb-10 space-y-3">
              <h1 className="font-heading text-4xl font-normal tracking-tight text-[#151715] lg:text-5xl">
                Welcome back.
              </h1>

              <p className="pt-1 text-[13px] leading-6 text-[#444844]">
                Sign in to continue discovering your personal style.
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

                <div className="rounded-[4px] border border-[#DCD7CE] bg-white shadow-sm transition-colors focus-within:border-[#292B29]">
                  <input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="name@domain.com"
                    autoComplete="email"
                    required
                    disabled={isSubmitting}
                    className="h-[48px] w-full bg-transparent px-4 text-[13px] text-[#151715] outline-none placeholder:text-[#B8B8B3] disabled:opacity-60"
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-2">
                <label
                  htmlFor="password"
                  className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-[#444844]"
                >
                  Password
                </label>

                <div className="relative rounded-[4px] border border-[#DCD7CE] bg-white shadow-sm transition-colors focus-within:border-[#292B29]">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••••••"
                    autoComplete="current-password"
                    required
                    disabled={isSubmitting}
                    className="h-[48px] w-full bg-transparent px-4 pr-12 text-[13px] text-[#151715] outline-none placeholder:text-[#B8B8B3] disabled:opacity-60"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((current) => !current)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    disabled={isSubmitting}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#777A75] transition-colors hover:text-[#151715]"
                  >
                    <VisibilityIcon visible={showPassword} />
                  </button>
                </div>
              </div>

              {/* Remember me and forgot password */}
              <div className="flex items-center justify-between gap-3 pt-1">
                <label className="group flex cursor-pointer select-none items-center gap-2.5">
                  <input
                    id="remember"
                    name="remember"
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(event) => setRememberMe(event.target.checked)}
                    disabled={isSubmitting}
                    className="peer sr-only"
                  />

                  <span className="flex h-4 w-4 items-center justify-center rounded-[2px] bg-white ring-1 ring-[#DCD7CE] transition-colors peer-checked:bg-[#292B29] peer-checked:ring-[#292B29]">
                    {rememberMe && (
                      <svg
                        viewBox="0 0 16 16"
                        className="h-3 w-3 text-white"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        aria-hidden="true"
                      >
                        <path d="m3 8 3 3 7-7" />
                      </svg>
                    )}
                  </span>

                  <span className="text-[11px] text-[#444844] transition-colors group-hover:text-[#151715]">
                    Remember me
                  </span>
                </label>

                <Link
                  href="/forgot-password"
                  className="text-[11px] text-[#444844] underline decoration-[#C4C7C3] underline-offset-4 transition-colors hover:text-[#151715] hover:decoration-[#151715]"
                >
                  Forgot Password?
                </Link>
              </div>

              {/* Feedback */}
              {message && (
                <p
                  role="status"
                  aria-live="polite"
                  className={`border px-3 py-2.5 text-xs leading-5 ${
                    messageType === "success"
                      ? "border-[#D8E0CD] bg-[#F3F6EF] text-[#41493B]"
                      : "border-red-200 bg-red-50 text-red-700"
                  }`}
                >
                  {message}
                </p>
              )}

              {/* Sign in */}
              <div className="pt-4">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex w-full items-center justify-center rounded-[4px] bg-[#292B29] px-6 py-[14px] text-[11px] font-medium uppercase tracking-[0.12em] text-white shadow-sm transition-colors duration-200 hover:bg-[#596152] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#596152] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting ? "Signing In..." : "Sign In"}
                </button>
              </div>
            </form>

            {/* Signup navigation */}
            <p className="mt-8 text-center text-[11px] leading-5 text-[#444844]">
              Don&apos;t have an account?{" "}
              <Link
                href="/sign-up"
                className="ml-1 font-medium text-[#151715] underline underline-offset-4 transition-colors hover:text-[#596152]"
              >
                Create an Account
              </Link>
            </p>
          </div>

          <div className="h-2" />
        </section>

        {/* Right pane: editorial photograph */}
        <section
          aria-label="Dresswell menswear editorial"
          className="relative hidden min-h-screen w-full overflow-hidden bg-[#EDE8DE] lg:block lg:w-1/2"
        >
          <img
            src="/images/auth/signin-editorial.webp"
            alt="Mature gentleman wearing a beige linen blazer and charcoal trousers in a sunlit modern atelier"
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
        </section>
      </div>
    </main>
  );
}
