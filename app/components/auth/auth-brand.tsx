
import Link from "next/link";

export default function AuthBrand() {
  return (
    <Link
      href="/"
      aria-label="Dresswell home"
      className="inline-flex flex-col items-start"
    >
      <span className="font-heading text-[34px] leading-none tracking-tight text-charcoal">
        Dresswell
      </span>
      <span className="mt-2 text-[9px] font-medium uppercase tracking-[0.24em] text-sage">
        Personal style, thoughtfully curated
      </span>
    </Link>
  );
}
