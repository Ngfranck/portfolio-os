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
 * Minimal dot-and-ring cursor rendered in white with difference blending,
 * so it stays subtle and legible over both light/dark surfaces and imagery.
 * The ring (anchor) trails the dot and appears on interactive elements;
 * the pill carries only a small contextual label.
 */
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
      {/* Trailing ring, revealed on interactive / inspectable elements */}
      <div
        ref={anchorRef}
        className="pointer-events-none fixed left-0 top-0 will-change-transform"
        style={{
          width: "var(--portfolio-cursor-anchor-size)",
          height: "var(--portfolio-cursor-anchor-size)",
          borderRadius: "50%",
          border: "1px solid #ffffff",
          mixBlendMode: "difference",
        }}
      />

      {/* Pointer dot */}
      <div
        ref={nibRef}
        className="pointer-events-none fixed left-0 top-0 will-change-transform"
        style={{
          width: "var(--portfolio-cursor-size)",
          height: "var(--portfolio-cursor-size)",
          mixBlendMode: "difference",
        }}
      >
        <span className="block h-full w-full rounded-full bg-white" />
      </div>

      {/* Contextual label for project cards and inspectable media */}
      <div
        ref={pillRef}
        className="pointer-events-none fixed left-0 top-0 inline-flex items-center will-change-transform"
        style={{
          height: "var(--portfolio-cursor-pill-height)",
          color: "#ffffff",
          mixBlendMode: "difference",
        }}
      >
        <span
          ref={labelRef}
          className="whitespace-nowrap font-display text-[9px] font-semibold tracking-[0.18em] lg:text-[10px]"
        />
      </div>
    </div>
  );
}
