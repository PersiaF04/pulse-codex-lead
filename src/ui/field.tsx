import { useId, type InputHTMLAttributes } from "react";

export function Field({ label, error, hint, className = "", ...props }: InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string; hint?: string }) {
  const id = useId();
  const note = error ?? hint;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="font-display text-lg">{label}</label>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={note ? `${id}-note` : undefined}
        className={`min-h-11 rounded-card border bg-ink px-3 text-paper ${error ? "border-ember" : "border-line"} ${className}`}
        {...props}
      />
      {note && <p id={`${id}-note`} className={error ? "text-ember" : "text-muted"}>{note}</p>}
    </div>
  );
}
