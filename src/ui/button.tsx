import type { ButtonHTMLAttributes } from "react";

const variants = {
  primary: "bg-ember text-ember-ink hover:bg-paper",
  ghost: "border border-line text-paper hover:bg-raised",
} as const;

export function Button({ variant = "primary", className = "", ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof variants }) {
  return (
    <button
      className={`min-h-11 cursor-pointer rounded-card px-5 font-sans font-semibold tracking-wide transition-colors disabled:opacity-60 ${variants[variant]} ${className}`}
      {...props}
    />
  );
}
