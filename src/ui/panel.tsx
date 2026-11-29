import type { HTMLAttributes } from "react";

export function Panel({ blocker = false, className = "", ...props }: HTMLAttributes<HTMLElement> & { blocker?: boolean }) {
  return (
    <section
      className={`rounded-card border border-line bg-panel p-4 sm:p-6 ${blocker ? "blocker-edge" : ""} ${className}`}
      {...props}
    />
  );
}
