import type { HTMLAttributes, ReactNode } from "react";

export type CardVariant =
  | "surface"
  | "plain"
  | "dark";

export interface CardProps
  extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  variant?: CardVariant;
  elevated?: boolean;
}

const variants: Record<CardVariant, string> = {
  surface:
    "bg-surface text-text-primary border border-border",
  plain:
    "bg-background text-text-primary",
  dark:
    "bg-dark text-[var(--portfolio-dark-text)]",
};

export function Card({
  children,
  variant = "surface",
  elevated = false,
  className = "",
  ...props
}: CardProps) {
  return (
    <div
      className={`
        rounded-card
        ${variants[variant]}
        ${elevated ? "shadow-md" : ""}
        ${className}
      `}
      {...props}
    >
      {children}
    </div>
  );
}
