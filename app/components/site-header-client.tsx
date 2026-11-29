
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { signOut } from "next-auth/react";

interface SiteHeaderClientProps {
  isAuthenticated: boolean;
  email: string | null;
}

const navigation = [
  { label: "Home", href: "/" },
  { label: "Discover", href: "/discover" },
  { label: "Outfit Builder", href: "/outfit-studio" },
  { label: "My Wardrobe", href: "/wardrobe" },
  { label: "Brands", href: "/brands" },
];

export default function SiteHeaderClient({
  isAuthenticated,
  email,
}: SiteHeaderClientProps) {
  const pathname = usePathname();

  const [menuOpen, setMenuOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  const isAuthPage = [
    "/sign-in",
    "/sign-up",
    "/forgot-password",
    "/verify-email",
    "/reset-password",
  ].includes(pathname);

  if (isAuthPage) {
    return null;
  }

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

 async function handleSignOut() {
  if (signingOut) return;

  setSigningOut(true);
  closeMenu();

  try {
    await signOut({
      redirectTo: "/",
    });
  } catch (error) {
    console.error("Sign-out error:", error);
    setSigningOut(false);
  }
}

  const accountLabel = email
    ? email.split("@")[0]
    : "My Account";

  return (
    <header className="sticky top-0 z-50 border-b border-charcoal/10 bg-ivory/95 backdrop-blur-md">
      <div className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between gap-5 px-5 md:px-10 lg:px-16">
        {/* Brand */}
        <Link
          href="/"
          onClick={closeMenu}
          className="shrink-0 font-heading text-[30px] leading-none tracking-tight md:text-[34px]"
          aria-label="Dresswell home"
        >
          Dresswell
        </Link>

        {/* Desktop navigation */}
        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-5 xl:flex 2xl:gap-8"
        >
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={`whitespace-nowrap border-b pb-1 text-[10px] font-medium uppercase tracking-[0.12em] transition-colors hover:text-sage 2xl:text-[11px] ${
                isActive(item.href)
                  ? "border-charcoal text-charcoal"
                  : "border-transparent text-charcoal/60"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Desktop actions */}
        <div className="flex shrink-0 items-center gap-3 sm:gap-5">
          <Link
            href="/discover"
            aria-label="Explore styles"
            className="hidden text-lg text-charcoal/60 transition-colors hover:text-charcoal sm:inline-flex"
          >
            ⌕
          </Link>

          {!isAuthenticated ? (
            <>
              <Link
                href="/sign-in"
                className="hidden whitespace-nowrap text-[10px] uppercase tracking-[0.12em] text-charcoal/65 transition-colors hover:text-charcoal md:inline-flex"
              >
                Sign In
              </Link>

              <Link
                href="/sign-up"
                className="hidden whitespace-nowrap text-[10px] font-medium uppercase tracking-[0.12em] text-charcoal transition-colors hover:text-sage md:inline-flex"
              >
                Sign Up
              </Link>

              <Link
                href="/outfit-studio"
                className="hidden whitespace-nowrap bg-charcoal px-5 py-3.5 text-[10px] font-medium uppercase tracking-[0.12em] text-white transition-colors hover:bg-sage sm:inline-flex"
              >
                Get Started
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/wardrobe"
                className="hidden max-w-[140px] truncate whitespace-nowrap text-[10px] uppercase tracking-[0.1em] text-charcoal/70 transition-colors hover:text-charcoal md:inline-flex"
                title={email ?? "My Account"}
              >
                {accountLabel}
              </Link>

              <button
                type="button"
                onClick={handleSignOut}
                disabled={signingOut}
                className="hidden whitespace-nowrap bg-charcoal px-5 py-3.5 text-[10px] font-medium uppercase tracking-[0.12em] text-white transition-colors hover:bg-sage disabled:opacity-60 sm:inline-flex"
              >
                {signingOut ? "Signing Out..." : "Sign Out"}
              </button>
            </>
          )}

          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={
              menuOpen ? "Close navigation menu" : "Open navigation menu"
            }
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            className="flex h-10 w-10 items-center justify-center border border-charcoal/15 text-charcoal transition-colors hover:bg-sand xl:hidden"
          >
            {menuOpen ? (
              <svg
                viewBox="0 0 24 24"
                width="21"
                height="21"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                aria-hidden="true"
              >
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            ) : (
              <svg
                viewBox="0 0 24 24"
                width="21"
                height="21"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                aria-hidden="true"
              >
                <path d="M3 7h18M3 12h18M3 17h18" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile navigation */}
      {menuOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className="border-t border-charcoal/10 bg-ivory px-5 py-5 shadow-sm md:px-10 lg:px-16 xl:hidden"
        >
          <div className="mx-auto flex max-w-[1440px] flex-col">
            {navigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={closeMenu}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={`border-b border-charcoal/10 py-4 text-[11px] font-medium uppercase tracking-[0.14em] transition-colors hover:text-sage ${
                  isActive(item.href)
                    ? "text-charcoal"
                    : "text-charcoal/75"
                }`}
              >
                {item.label}
              </Link>
            ))}

            {!isAuthenticated ? (
              <>
                <Link
                  href="/sign-in"
                  onClick={closeMenu}
                  className="mt-5 text-[11px] font-medium uppercase tracking-[0.14em] text-charcoal"
                >
                  Sign In
                </Link>

                <Link
                  href="/sign-up"
                  onClick={closeMenu}
                  className="mt-4 text-[11px] font-medium uppercase tracking-[0.14em] text-charcoal"
                >
                  Sign Up
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/wardrobe"
                  onClick={closeMenu}
                  className="mt-5 text-[11px] font-medium uppercase tracking-[0.14em] text-charcoal"
                >
                  My Account
                </Link>

                <button
                  type="button"
                  onClick={handleSignOut}
                  disabled={signingOut}
                  className="mt-4 text-left text-[11px] font-medium uppercase tracking-[0.14em] text-charcoal disabled:opacity-60"
                >
                  {signingOut ? "Signing Out..." : "Sign Out"}
                </button>
              </>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
