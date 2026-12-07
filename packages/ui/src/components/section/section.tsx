import type { HTMLAttributes, ReactNode } from "react";

export interface SectionProps
  extends HTMLAttributes<HTMLElement> {
  children: ReactNode;
}

export function Section({
  children,
  className = "",
  ...props
}: SectionProps) {
  return (
    <section
      className={`w-full py-[var(--portfolio-section-block)] sm:py-[var(--portfolio-section-block-sm)] lg:py-[var(--portfolio-section-block-lg)] ${className}`}
      {...props}
    >
      {children}
    </section>
  );
}