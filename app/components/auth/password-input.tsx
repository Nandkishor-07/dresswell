
"use client";

import { useState } from "react";

interface PasswordInputProps {
  id: string;
  label: string;
  placeholder?: string;
  autoComplete?: string;
  required?: boolean;
  minLength?: number;
}

export default function PasswordInput({
  id,
  label,
  placeholder = "Enter your password",
  autoComplete = "current-password",
  required = true,
  minLength,
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="w-full">
      <label
        htmlFor={id}
        className="mb-2 block text-[10px] font-medium uppercase tracking-[0.14em] text-charcoal/70"
      >
        {label}
      </label>

      <div className="relative">
        <input
          id={id}
          name={id}
          type={visible ? "text" : "password"}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required={required}
          minLength={minLength}
          className="h-[52px] w-full border border-charcoal/15 bg-white/70 px-4 pr-16 text-sm text-charcoal outline-none transition-colors placeholder:text-charcoal/30 hover:border-charcoal/30 focus:border-sage focus:ring-1 focus:ring-sage"
        />

        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? "Hide password" : "Show password"}
          className="absolute inset-y-0 right-4 text-[10px] font-medium uppercase tracking-wider text-sage hover:text-charcoal"
        >
          {visible ? "Hide" : "Show"}
        </button>
      </div>
    </div>
  );
}
