"use client";

import { PenToolCursorView } from "./PenToolGlyph";
import { usePenToolCursor } from "./usePenToolCursor";

export function CustomCursor() {
  const { isEnabled, rootRef, anchorRef, nibRef, pillRef, labelRef } =
    usePenToolCursor();

  if (!isEnabled) {
    return null;
  }

  return (
    <PenToolCursorView
      rootRef={rootRef}
      anchorRef={anchorRef}
      nibRef={nibRef}
      pillRef={pillRef}
      labelRef={labelRef}
    />
  );
}
