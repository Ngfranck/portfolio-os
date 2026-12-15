import type { RefObject } from "react";

export type CursorMode =
  | "default"
  | "interactive"
  | "magnetic"
  | "view"
  | "explore"
  | "open"
  | "drag"
  | "native";

type PenToolCursorViewProps = {
  rootRef: RefObject<HTMLDivElement | null>;
  anchorRef: RefObject<HTMLDivElement | null>;
  nibRef: RefObject<HTMLDivElement | null>;
  pillRef: RefObject<HTMLDivElement | null>;
  labelRef: RefObject<HTMLSpanElement | null>;
};

/**
 * Minimalist geometric Pen Tool nib pointing toward the top-left hotspot.
 * Uses only Design System color tokens so it remains legible on both
 * Dark Mode, Light Mode, and photographic surfaces.
 */
function PenToolSvg() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="block h-full w-full overflow-visible"
      style={{
        filter: "drop-shadow(0 2px 5px var(--portfolio-overlay-strong))",
      }}
    >
      {/* Nib body */}
      <path
        d="M1.5 1.5L11.5 5.5L16.2 12.6L12.6 16.2L5.5 11.5L1.5 1.5Z"
        fill="var(--portfolio-cursor-fill)"
        stroke="var(--portfolio-cursor-stroke)"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />

      {/* Precision center slit */}
      <line
        x1="1.9"
        y1="1.9"
        x2="8.4"
        y2="8.4"
        stroke="var(--portfolio-cursor-stroke)"
        strokeWidth="1.25"
        strokeLinecap="round"
      />

      {/* Breather hole */}
      <circle
        cx="9.5"
        cy="9.5"
        r="1.35"
        fill="var(--portfolio-cursor-stroke)"
      />

      {/* Nib collar */}
      <path
        d="M13.2 16.8L16.8 13.2L19.6 16L16 19.6L13.2 16.8Z"
        fill="var(--portfolio-cursor-fill)"
        stroke="var(--portfolio-cursor-stroke)"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function PenToolCursorView({
  rootRef,
  anchorRef,
  nibRef,
  pillRef,
  labelRef,
}: PenToolCursorViewProps) {
  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden"
    >
      {/* Vector anchor node revealed on interactive / inspectable elements */}
      <div
        ref={anchorRef}
        className="pointer-events-none fixed left-0 top-0 will-change-transform"
        style={{
          width: "var(--portfolio-cursor-anchor-size)",
          height: "var(--portfolio-cursor-anchor-size)",
          borderRadius: "var(--portfolio-radius-xs)",
          backgroundColor: "var(--portfolio-cursor-stroke)",
          border: "1.5px solid var(--portfolio-accent)",
          boxShadow: "var(--portfolio-cursor-shadow)",
        }}
      />

      {/* Geometric Pen Tool nib */}
      <div
        ref={nibRef}
        className="pointer-events-none fixed left-0 top-0 will-change-transform"
        style={{
          width: "var(--portfolio-cursor-size)",
          height: "var(--portfolio-cursor-size)",
          transformOrigin: "top left",
        }}
      >
        <PenToolSvg />
      </div>

      {/* Contextual editorial label for project cards and inspectable media */}
      <div
        ref={pillRef}
        className="pointer-events-none fixed left-0 top-0 inline-flex items-center gap-1.5 rounded-full px-2.5 backdrop-blur-md will-change-transform lg:px-3"
        style={{
          height: "var(--portfolio-cursor-pill-height)",
          backgroundColor: "var(--portfolio-cursor-surface)",
          color: "var(--portfolio-cursor-text)",
          border: "1px solid var(--portfolio-cursor-border)",
          boxShadow: "var(--portfolio-cursor-shadow)",
        }}
      >
        <span
          className="h-1.5 w-1.5 shrink-0 rounded-full"
          style={{ backgroundColor: "var(--portfolio-accent)" }}
        />
        <span
          ref={labelRef}
          className="whitespace-nowrap font-display text-[9px] font-semibold tracking-[0.14em] lg:text-[10px]"
        />
      </div>
    </div>
  );
}
