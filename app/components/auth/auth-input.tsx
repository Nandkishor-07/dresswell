
import type { InputHTMLAttributes } from "react";

interface AuthInputProps
  extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
}

export default function AuthInput({
  label,
  id,
  className = "",
  ...props
}: AuthInputProps) {
  return (
    <div className="w-full">
      <label
        htmlFor={id}
        className="mb-2 block text-[10px] font-medium uppercase tracking-[0.14em] text-charcoal/70"
      >
        {label}
      </label>

      <input
        id={id}
        className={`h-[52px] w-full border border-charcoal/15 bg-white/70 px-4 text-sm text-charcoal outline-none transition-colors placeholder:text-charcoal/30 hover:border-charcoal/30 focus:border-sage focus:ring-1 focus:ring-sage ${className}`}
        {...props}
      />
    </div>
  );
}
