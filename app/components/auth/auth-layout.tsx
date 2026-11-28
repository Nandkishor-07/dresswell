
import type { ReactNode } from "react";
import AuthBrand from "./auth-brand";

interface AuthLayoutProps {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
  footer?: ReactNode;
}

export default function AuthLayout({
  eyebrow,
  title,
  description,
  children,
  footer,
}: AuthLayoutProps) {
  return (
    <main className="min-h-[calc(100vh-0px)] bg-ivory text-charcoal">
      <div className="grid min-h-screen lg:grid-cols-2">
        {/* Editorial brand panel */}
        <section className="relative hidden overflow-hidden bg-sand px-12 py-12 lg:flex lg:flex-col lg:justify-between xl:px-20">
          <AuthBrand />

          <div className="relative z-10 max-w-xl py-16">
            <p className="mb-6 text-[10px] font-medium uppercase tracking-[0.24em] text-sage">
              The art of dressing well
            </p>

            <h2 className="font-heading text-6xl leading-[1.08] tracking-tight xl:text-7xl">
              Style is not
              <br />
              about more.
              <br />
              It&apos;s about
              <br />
              <span className="italic text-sage">you.</span>
            </h2>

            <p className="mt-8 max-w-sm text-sm leading-7 text-charcoal/65">
              Discover a more considered approach to menswear.
              Build your wardrobe, create thoughtful outfits,
              and find a style that feels like your own.
            </p>
          </div>

          <div className="flex items-center justify-between border-t border-charcoal/10 pt-5 text-[9px] uppercase tracking-[0.18em] text-charcoal/45">
            <span>Dresswell for men</span>
            <span>Est. for your everyday</span>
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-32 -right-24 h-[420px] w-[420px] rounded-full border border-charcoal/10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-20 -right-12 h-[300px] w-[300px] rounded-full border border-charcoal/10"
          />
        </section>

        {/* Form panel */}
        <section className="flex min-h-screen flex-col px-6 py-8 sm:px-10 lg:px-12 xl:px-20">
          <div className="lg:hidden">
            <AuthBrand />
          </div>

          <div className="mx-auto flex w-full max-w-[440px] flex-1 flex-col justify-center py-12">
            <div className="mb-9">
              <p className="mb-4 text-[10px] font-medium uppercase tracking-[0.2em] text-sage">
                {eyebrow}
              </p>

              <h1 className="font-heading text-4xl leading-tight tracking-tight sm:text-5xl">
                {title}
              </h1>

              <p className="mt-4 max-w-md text-sm leading-7 text-charcoal/60">
                {description}
              </p>
            </div>

            {children}

            {footer && (
              <div className="mt-8 border-t border-charcoal/10 pt-6 text-center text-sm text-charcoal/60">
                {footer}
              </div>
            )}
          </div>

          <div className="py-5 text-center text-[9px] uppercase tracking-[0.16em] text-charcoal/40">
            © {new Date().getFullYear()} Dresswell. All rights reserved.
          </div>
        </section>
      </div>
    </main>
  );
}
