
import Image from "next/image";
import Link from "next/link";
/* eslint-disable @next/next/no-img-element */

const occasions = [
  {
    number: "01",
    name: "Everyday",
    image: "/images/dresswell/occasions/everyday.webp",
    alt: "Man wearing an ivory knit sweater and navy tailored trousers in a Mediterranean courtyard",
  },
  {
    number: "02",
    name: "Office",
    image: "/images/dresswell/occasions/office.webp",
    alt: "Man wearing a light blue shirt and navy tailored trousers in a modern professional setting",
  },
  {
    name: "Smart Casual",
    image: "/images/dresswell/occasions/smart-casual.webp",
    alt: "Man wearing a navy blazer, ivory knit polo and beige tailored trousers",
  },
  {
    name: "Date Night",
    image: "/images/dresswell/occasions/date-night.webp",
    alt: "Man wearing a charcoal blazer and dark tailored outfit at an evening restaurant",
  },
  {
    name: "Weddings",
    image: "/images/dresswell/occasions/weddings.webp",
    alt: "Man wearing an elegant ivory tailored suit at a wedding venue",
  },
  {
    name: "Travel",
    image: "/images/dresswell/occasions/travel.webp",
    alt: "Man wearing a cream jacket and olive trousers with a leather backpack on a Mediterranean promenade",
  },
];

const looks = [
  {
    name: "Modern Smart Casual",
    image: "/images/dresswell/lookbook/lookbook-01.webp",
  },
  {
    name: "Refined Office Wear",
    image: "/images/dresswell/lookbook/lookbook-02.webp",
  },
  {
    name: "Minimal Weekend",
    image: "/images/dresswell/lookbook/lookbook-03.webp",
  },
  {
    name: "Evening Elegance",
    image: "/images/dresswell/lookbook/lookbook-04.webp",
  },
];

const wardrobeItems = [
  {
    category: "Jacket",
    name: "Sand Linen Blazer",
    image: "/images/dresswell/wardrobe/wardrobe-blazer.webp",
  },
  {
    category: "Shirt",
    name: "Poplin White Shirt",
    image: "/images/dresswell/wardrobe/wardrobe-shirt.webp",
  },
  {
    category: "Trousers",
    name: "Pleated Charcoal Wool",
    image: "/images/dresswell/wardrobe/wardrobe-trousers.webp",
  },
  {
    category: "Footwear",
    name: "Dark Brown Suede Loafers",
    image: "/images/dresswell/wardrobe/wardrobe-loafers.webp",
  },
];

function SectionEyebrow({ children }: { children: React.ReactNode }) {
  return (
    <span className="mb-3 block text-[10px] font-semibold uppercase tracking-[0.18em] text-sage">
      {children}
    </span>
  );
}

function Arrow() {
  return (
    <span
      aria-hidden="true"
      className="text-xl transition-transform group-hover:translate-x-1"
    >
      →
    </span>
  );
}

export default function Home() {
  return (
    <main
      id="top"
      className="min-h-screen overflow-hidden bg-ivory text-charcoal"
    >
      {/* Hero */}
      <section className="bg-ivory">
        <div className="mx-auto grid max-w-[1440px] items-center gap-10 px-5 py-12 md:px-10 md:py-16 xl:grid-cols-2 xl:gap-16 xl:px-16 xl:py-24">
          <div className="max-w-xl">
            <SectionEyebrow>Dresswell — Personal Styling</SectionEyebrow>

            <h1 className="mb-6 font-heading text-[clamp(2.75rem,5vw,4.5rem)] leading-[1.06] tracking-tight text-charcoal">
              Dress better.
              <br />
              Feel confident.
            </h1>

            <p className="mb-9 max-w-lg text-base leading-8 text-charcoal/70 sm:text-lg">
              Create coordinated outfits around your personal style, your
              wardrobe and every occasion.
            </p>

            <div className="flex flex-col gap-3 sm:flex-row">
              <Link
                href="/outfit-studio"
                className="bg-charcoal px-8 py-4 text-center text-[11px] font-medium uppercase tracking-[0.13em] text-white transition-colors hover:bg-sage"
              >
                Create Your Outfit
              </Link>

              <Link
                href="/discover"
                className="bg-sand px-8 py-4 text-center text-[11px] font-medium uppercase tracking-[0.13em] text-charcoal transition-colors hover:bg-taupe/60"
              >
                Discover Styles
              </Link>
            </div>
          </div>

          <div className="mx-auto aspect-[4/5] w-full max-w-[540px] overflow-hidden bg-sand lg:ml-auto">
            <Image
              src="/images/dresswell/hero/hero-editorial.webp"
              alt="Man wearing an ivory knit polo, charcoal tailored trousers and brown suede loafers in a Mediterranean courtyard"
              width={1122}
              height={1402}
              priority
              sizes="(max-width: 1279px) 100vw, 45vw"
              className="h-full w-full object-cover object-top transition-transform duration-700 hover:scale-[1.02]"
            />
          </div>
        </div>
      </section>

      {/* Discover by occasion */}
      <section id="occasions" className="bg-sand/45 py-20 md:py-28">
        <div className="mx-auto max-w-[1440px] px-5 md:px-10 lg:px-16">
          <div className="mb-10 max-w-xl md:mb-14">
            <SectionEyebrow>Curation Guide</SectionEyebrow>

            <h2 className="mb-3 font-heading text-4xl leading-tight sm:text-5xl">
              What are you dressing for?
            </h2>

            <p className="text-[15px] leading-7 text-charcoal/65">
              Find coordinated looks for the moments that matter.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
            {occasions.map((occasion) => (
              <Link
                key={occasion.number ?? occasion.name}
                href="/discover"
                className="group overflow-hidden bg-white"
              >
                <div className="aspect-[4/5] overflow-hidden bg-sand">
                  <img
                    src={occasion.image}
                    alt={occasion.alt}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.035]"
                  />
                </div>

                <div className="flex items-center justify-between p-5 md:p-6">
                  <div>
                    <span className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.16em] text-sage">
                      {occasion.number ? `Occasion ${occasion.number}` : "Occasion"}
                    </span>

                    <h3 className="font-heading text-2xl">
                      {occasion.name}
                    </h3>
                  </div>

                  <Arrow />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="bg-ivory py-20 md:py-28">
        <div className="mx-auto max-w-[1440px] px-5 md:px-10 lg:px-16">
          <div className="mx-auto mb-12 max-w-xl text-center md:mb-16">
            <SectionEyebrow>The Process</SectionEyebrow>

            <h2 className="font-heading text-4xl leading-tight sm:text-5xl">
              Your style, made simple.
            </h2>
          </div>

          <div className="grid gap-5 md:grid-cols-3 md:gap-7">
            {[
              {
                number: "01",
                title: "Choose your preferences",
                description:
                  "Select your occasion, preferred style and clothing preferences to establish your personal sartorial baseline.",
              },
              {
                number: "02",
                title: "Discover your outfit",
                description:
                  "Explore coordinated outfits created around your preferences, harmonizing silhouette, tone, and proportion.",
              },
              {
                number: "03",
                title: "Make it yours",
                description:
                  "Customize your look, preview it in context, and save your favorite outfits directly to your collection.",
              },
            ].map((step) => (
              <div
                key={step.number}
                className="flex min-h-[250px] flex-col justify-between bg-white p-7 md:p-9"
              >
                <div>
                  <span className="mb-7 block font-heading text-3xl text-sage">
                    {step.number}
                  </span>

                  <h3 className="mb-3 font-heading text-2xl">
                    {step.title}
                  </h3>

                  <p className="text-sm leading-7 text-charcoal/65">
                    {step.description}
                  </p>
                </div>

                <span className="mt-8 block h-px w-8 bg-sage/50" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Lookbook */}
      <section id="lookbook" className="bg-sand/45 py-20 md:py-28">
        <div className="mx-auto max-w-[1440px] px-5 md:px-10 lg:px-16">
          <div className="mb-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between md:mb-14">
            <div>
              <SectionEyebrow>Editorial Lookbook</SectionEyebrow>

              <h2 className="font-heading text-4xl leading-tight sm:text-5xl">
                Find your next look.
              </h2>
            </div>

            <Link
              href="/discover"
              className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.13em] transition-colors hover:text-sage"
            >
              View Full Lookbook <Arrow />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {looks.map((look) => (
              <article key={look.name} className="overflow-hidden bg-white">
                <div className="aspect-[3/4] overflow-hidden bg-sand">
                  <img
                    src={look.image}
                    alt={look.name}
                    loading="lazy"
                    className="h-full w-full object-cover object-top transition-transform duration-700 hover:scale-[1.035]"
                  />
                </div>

                <div className="p-5">
                  <h3 className="mb-4 font-heading text-2xl">
                    {look.name}
                  </h3>

                  <Link
                    href="/discover"
                    className="inline-flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.13em] text-charcoal/65 transition-colors hover:text-charcoal"
                  >
                    Explore Look <Arrow />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Personal wardrobe */}
      <section id="wardrobe" className="bg-ivory py-20 md:py-28">
        <div className="mx-auto grid max-w-[1440px] items-center gap-12 px-5 md:px-10 lg:grid-cols-2 lg:gap-16 lg:px-16">
          <div className="max-w-lg">
            <SectionEyebrow>Wardrobe Integration</SectionEyebrow>

            <h2 className="mb-5 font-heading text-4xl leading-tight sm:text-5xl">
              Make your wardrobe work for you.
            </h2>

            <p className="mb-8 text-base leading-8 text-charcoal/70">
              Bring your own clothes into Dresswell and create new combinations
              using pieces you already own.
            </p>

            <Link
              href="/wardrobe"
              className="inline-block bg-charcoal px-8 py-4 text-[11px] font-medium uppercase tracking-[0.13em] text-white transition-colors hover:bg-sage"
            >
              Explore My Wardrobe
            </Link>
          </div>

          <div className="bg-sand/55 p-4 sm:p-6 lg:p-7">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-3">
                {wardrobeItems.map((item) => (
                  <div
                    key={item.category}
                    className="flex items-center gap-4 bg-white p-3"
                  >
                    <div className="h-16 w-16 shrink-0 overflow-hidden bg-sand">
                      <img
                        src={item.image}
                        alt={item.name}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </div>

                    <div className="min-w-0">
                      <span className="mb-1 block text-[9px] font-semibold uppercase tracking-[0.15em] text-sage">
                        {item.category}
                      </span>

                      <h3 className="font-heading text-lg leading-snug">
                        {item.name}
                      </h3>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-col justify-between bg-white p-3">
                <div className="aspect-[3/4] overflow-hidden bg-sand">
                  <img
                    src="/images/dresswell/wardrobe/wardrobe-ensemble.webp"
                    alt="Coordinated outfit combining a sand blazer, white shirt, charcoal trousers and brown loafers"
                    loading="lazy"
                    className="h-full w-full object-cover object-top"
                  />
                </div>

                <div className="flex items-center justify-between gap-2 py-4">
                  <div>
                    <span className="mb-1 block text-[9px] font-semibold uppercase tracking-[0.14em] text-sage">
                      Assembled Ensemble
                    </span>

                    <h3 className="font-heading text-lg">
                      Look #14 — Atelier Studio
                    </h3>
                  </div>

                  <span
                    aria-label="Coordinated look"
                    className="text-xl text-sage"
                  >
                    ✓
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-charcoal/10 bg-sand/45">
        <div className="mx-auto max-w-[1440px] px-5 py-14 md:px-10 md:py-20 lg:px-16">
          <div className="flex flex-col justify-between gap-10 border-b border-charcoal/10 pb-10 md:flex-row md:items-start">
            <div>
              <Link href="/" className="font-heading text-3xl">
                Dresswell
              </Link>

              <p className="mt-3 font-heading text-xl italic text-sage">
                Personal style. Thoughtfully put together.
              </p>
            </div>

            <nav className="flex flex-wrap gap-x-7 gap-y-4">
              <Link
                href="/"
                className="text-[10px] uppercase tracking-[0.12em] text-charcoal/65 hover:text-charcoal"
              >
                Home
              </Link>

              <Link
                href="/discover"
                className="text-[10px] uppercase tracking-[0.12em] text-charcoal/65 hover:text-charcoal"
              >
                Discover
              </Link>

              <Link
                href="/outfit-studio"
                className="text-[10px] uppercase tracking-[0.12em] text-charcoal/65 hover:text-charcoal"
              >
                Outfit Builder
              </Link>

              <Link
                href="/wardrobe"
                className="text-[10px] uppercase tracking-[0.12em] text-charcoal/65 hover:text-charcoal"
              >
                My Wardrobe
              </Link>

              <Link
                href="/brands"
                className="text-[10px] uppercase tracking-[0.12em] text-charcoal/65 hover:text-charcoal"
              >
                Brands
              </Link>
            </nav>
          </div>

          <div className="flex flex-col gap-3 pt-7 text-[9px] uppercase tracking-[0.13em] text-charcoal/55 sm:flex-row sm:items-center sm:justify-between">
            <span>© 2026 Dresswell. All rights reserved.</span>
            <span>Discreet Digital Curation</span>
          </div>
        </div>
      </footer>
    </main>
  );
}
