"use client";

import { useEffect, useRef, useState } from "react";

import gsap from "gsap";

import type { CursorMode } from "./PenToolGlyph";

const INTERACTIVE_SELECTOR = [
  "[data-cursor]",
  "a",
  "button",
  '[role="button"]',
  "summary",
  "label[for]",
  "input",
  "textarea",
  "select",
  '[contenteditable="true"]',
].join(",");

const PILL_LABELS: Partial<Record<CursorMode, string>> = {
  view: "VIEW",
  explore: "EXPLORE",
  open: "OPEN ↗",
  drag: "DRAG",
};

function isNativeCursorElement(element: Element): boolean {
  return (
    element instanceof HTMLInputElement ||
    element instanceof HTMLTextAreaElement ||
    element instanceof HTMLSelectElement ||
    (element instanceof HTMLElement && element.isContentEditable)
  );
}

function resolveCursorMode(element: Element | null): CursorMode {
  if (!element) {
    return "default";
  }

  if (isNativeCursorElement(element)) {
    return "native";
  }

  const explicit = element.getAttribute("data-cursor");
  if (
    explicit === "view" ||
    explicit === "explore" ||
    explicit === "open" ||
    explicit === "drag" ||
    explicit === "magnetic" ||
    explicit === "interactive"
  ) {
    return explicit;
  }

  if (element.tagName.toLowerCase() === "a") {
    const href = element.getAttribute("href") ?? "";
    if (href.startsWith("http://") || href.startsWith("https://")) {
      return "open";
    }
    return "interactive";
  }

  return "interactive";
}

export function usePenToolCursor() {
  const [isEnabled, setIsEnabled] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const anchorRef = useRef<HTMLDivElement>(null);
  const nibRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const finePointerQuery = window.matchMedia(
      "(hover: hover) and (pointer: fine)",
    );

    const syncPointerSupport = () => {
      setIsEnabled(finePointerQuery.matches);
    };

    syncPointerSupport();
    finePointerQuery.addEventListener("change", syncPointerSupport);

    return () => {
      finePointerQuery.removeEventListener("change", syncPointerSupport);
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;

    if (!isEnabled) {
      root.classList.remove("has-custom-cursor");
      return;
    }

    const cursor = rootRef.current;
    const anchor = anchorRef.current;
    const nib = nibRef.current;
    const pill = pillRef.current;
    const label = labelRef.current;

    if (!cursor || !anchor || !nib || !pill || !label) {
      return;
    }

    root.classList.add("has-custom-cursor");

    const reducedMotionQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );
    let prefersReducedMotion = reducedMotionQuery.matches;

    const pointer = { x: -100, y: -100 };
    const nibPos = { x: -100, y: -100 };
    const anchorPos = { x: -100, y: -100 };
    const pillPos = { x: -100, y: -100 };

    let currentMode: CursorMode = "default";
    let isVisible = false;
    let isPressed = false;
    let animationFrame = 0;
    let isLoopRunning = false;
    let magneticTarget: HTMLElement | null = null;
    let activeInteractiveElement: Element | null = null;

    // Center the 6px dot on the true pointer hotspot
    const tipOffset = -3;

    gsap.set(cursor, { opacity: 0 });
    gsap.set(anchor, { xPercent: -50, yPercent: -50, scale: 0.4, opacity: 0 });
    gsap.set(nib, {
      xPercent: 0,
      yPercent: 0,
      scale: 1,
      rotation: 0,
      opacity: 1,
    });
    gsap.set(pill, {
      xPercent: 0,
      yPercent: 0,
      scale: 0.92,
      opacity: 0,
    });

    const setAnchorX = gsap.quickSetter(anchor, "x", "px");
    const setAnchorY = gsap.quickSetter(anchor, "y", "px");
    const setNibX = gsap.quickSetter(nib, "x", "px");
    const setNibY = gsap.quickSetter(nib, "y", "px");
    const setPillX = gsap.quickSetter(pill, "x", "px");
    const setPillY = gsap.quickSetter(pill, "y", "px");

    const getPillOffset = (x: number, y: number) => {
      const compact = window.innerWidth < 1024;
      const pillWidthEstimate = compact ? 92 : 104;
      const pillHeightEstimate = 36;
      const rightEdgeMargin = 16;
      const bottomEdgeMargin = 16;

      const offsetX =
        x + 22 + pillWidthEstimate > window.innerWidth - rightEdgeMargin
          ? -pillWidthEstimate - 8
          : 22;

      const offsetY =
        y + 22 + pillHeightEstimate > window.innerHeight - bottomEdgeMargin
          ? -pillHeightEstimate - 6
          : 20;

      return { offsetX, offsetY };
    };

    const positionElements = () => {
      const nibSnapOffset = 0;

      setAnchorX(anchorPos.x);
      setAnchorY(anchorPos.y);
      setNibX(nibPos.x + tipOffset + nibSnapOffset);
      setNibY(nibPos.y + tipOffset + nibSnapOffset);

      const { offsetX, offsetY } = getPillOffset(pillPos.x, pillPos.y);
      setPillX(pillPos.x + offsetX);
      setPillY(pillPos.y + offsetY);
    };

    const showCursor = () => {
      if (isVisible) {
        return;
      }
      isVisible = true;
      gsap.to(cursor, {
        opacity: currentMode === "native" ? 0 : 1,
        duration: prefersReducedMotion ? 0 : 0.16,
        ease: "power2.out",
        overwrite: "auto",
      });
    };

    const hideCursor = () => {
      if (!isVisible) {
        return;
      }
      isVisible = false;
      gsap.to(cursor, {
        opacity: 0,
        duration: prefersReducedMotion ? 0 : 0.18,
        ease: "power2.out",
        overwrite: "auto",
      });
    };

    const resetMagneticTarget = () => {
      if (!magneticTarget) {
        return;
      }

      gsap.to(magneticTarget, {
        x: 0,
        y: 0,
        duration: prefersReducedMotion ? 0 : 0.35,
        ease: "power3.out",
        overwrite: "auto",
      });

      magneticTarget = null;
    };

    const applyModeVisuals = (mode: CursorMode) => {
      const duration = prefersReducedMotion ? 0 : 0.2;
      const pillText = PILL_LABELS[mode];
      const isPillMode = Boolean(pillText);
      const isInteractive = mode !== "default" && mode !== "native";
      const pressScale = isPressed ? 0.92 : 1;

      if (mode === "native") {
        gsap.to(cursor, {
          opacity: 0,
          duration: prefersReducedMotion ? 0 : 0.12,
          overwrite: "auto",
        });
        return;
      }

      if (isVisible) {
        gsap.to(cursor, {
          opacity: 1,
          duration: prefersReducedMotion ? 0 : 0.15,
          overwrite: "auto",
        });
      }

      if (pillText) {
        label.textContent = pillText;
      }

      gsap.to(anchor, {
        opacity: isInteractive ? 1 : 0,
        scale: isInteractive ? (isPressed ? 0.85 : 1) : 0.4,
        duration,
        ease: "power3.out",
        overwrite: "auto",
      });

      gsap.to(nib, {
        scale: (isInteractive ? 1.06 : 1) * pressScale,
        rotation: isInteractive ? -3 : 0,
        duration,
        ease: "power3.out",
        overwrite: "auto",
      });

      gsap.to(pill, {
        opacity: isPillMode ? 1 : 0,
        scale: isPillMode ? pressScale : 0.92,
        duration,
        ease: "power3.out",
        overwrite: "auto",
      });

      positionElements();
    };

    const setCursorMode = (mode: CursorMode) => {
      if (currentMode === mode) {
        return;
      }
      currentMode = mode;
      applyModeVisuals(mode);
    };

    const stopLoop = () => {
      if (isLoopRunning) {
        cancelAnimationFrame(animationFrame);
        isLoopRunning = false;
      }
    };

    const tick = () => {
      const nibFactor = prefersReducedMotion ? 1 : 0.45;
      const anchorFactor = prefersReducedMotion ? 1 : 0.16;
      const pillFactor = prefersReducedMotion ? 1 : 0.22;

      nibPos.x += (pointer.x - nibPos.x) * nibFactor;
      nibPos.y += (pointer.y - nibPos.y) * nibFactor;
      anchorPos.x += (pointer.x - anchorPos.x) * anchorFactor;
      anchorPos.y += (pointer.y - anchorPos.y) * anchorFactor;
      pillPos.x += (pointer.x - pillPos.x) * pillFactor;
      pillPos.y += (pointer.y - pillPos.y) * pillFactor;

      positionElements();

      const settled =
        Math.abs(pointer.x - nibPos.x) < 0.1 &&
        Math.abs(pointer.y - nibPos.y) < 0.1 &&
        Math.abs(pointer.x - anchorPos.x) < 0.1 &&
        Math.abs(pointer.y - anchorPos.y) < 0.1 &&
        Math.abs(pointer.x - pillPos.x) < 0.1 &&
        Math.abs(pointer.y - pillPos.y) < 0.1;

      if (settled) {
        nibPos.x = pointer.x;
        nibPos.y = pointer.y;
        anchorPos.x = pointer.x;
        anchorPos.y = pointer.y;
        pillPos.x = pointer.x;
        pillPos.y = pointer.y;
        positionElements();
        isLoopRunning = false;
        return;
      }

      animationFrame = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (isLoopRunning || document.hidden) {
        return;
      }
      isLoopRunning = true;
      animationFrame = requestAnimationFrame(tick);
    };

    const syncInteractiveElement = (element: Element | null) => {
      if (activeInteractiveElement === element) {
        return;
      }

      activeInteractiveElement = element;
      const nextMode = resolveCursorMode(element);

      if (
        nextMode === "magnetic" &&
        element instanceof HTMLElement &&
        !prefersReducedMotion
      ) {
        if (magneticTarget && magneticTarget !== element) {
          resetMagneticTarget();
        }
        magneticTarget = element;
      } else {
        resetMagneticTarget();
      }

      setCursorMode(nextMode);
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" && event.pointerType !== "pen") {
        return;
      }

      if (!isVisible) {
        nibPos.x = event.clientX;
        nibPos.y = event.clientY;
        anchorPos.x = event.clientX;
        anchorPos.y = event.clientY;
        pillPos.x = event.clientX;
        pillPos.y = event.clientY;
      }

      pointer.x = event.clientX;
      pointer.y = event.clientY;

      showCursor();
      startLoop();

      if (magneticTarget && !prefersReducedMotion) {
        const rect = magneticTarget.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const maxOffset = 7;

        const offsetX = Math.max(
          -maxOffset,
          Math.min(maxOffset, (event.clientX - centerX) * 0.12),
        );
        const offsetY = Math.max(
          -maxOffset,
          Math.min(maxOffset, (event.clientY - centerY) * 0.12),
        );

        gsap.to(magneticTarget, {
          x: offsetX,
          y: offsetY,
          duration: 0.28,
          ease: "power3.out",
          overwrite: "auto",
        });
      }
    };

    const handleMouseOver = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) {
        return;
      }
      syncInteractiveElement(event.target.closest(INTERACTIVE_SELECTOR));
    };

    const handleMouseOut = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) {
        return;
      }

      const nextElement =
        event.relatedTarget instanceof Element
          ? event.relatedTarget.closest(INTERACTIVE_SELECTOR)
          : null;

      syncInteractiveElement(nextElement);
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" && event.pointerType !== "pen") {
        return;
      }
      isPressed = true;
      applyModeVisuals(currentMode);
    };

    const handlePointerUp = () => {
      if (!isPressed) {
        return;
      }
      isPressed = false;
      applyModeVisuals(currentMode);
    };

    const handleMouseLeaveWindow = () => {
      isPressed = false;
      activeInteractiveElement = null;
      resetMagneticTarget();
      setCursorMode("default");
      hideCursor();
      stopLoop();
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
        hideCursor();
      }
    };

    const handleReducedMotionChange = (event: MediaQueryListEvent) => {
      prefersReducedMotion = event.matches;
      if (prefersReducedMotion) {
        resetMagneticTarget();
      }
      applyModeVisuals(currentMode);
    };

    window.addEventListener("pointermove", handlePointerMove, {
      passive: true,
    });
    window.addEventListener("pointerdown", handlePointerDown, {
      passive: true,
    });
    window.addEventListener("pointerup", handlePointerUp, { passive: true });
    document.addEventListener("mouseover", handleMouseOver, { passive: true });
    document.addEventListener("mouseout", handleMouseOut, { passive: true });
    document.addEventListener("mouseleave", handleMouseLeaveWindow);
    window.addEventListener("blur", handleMouseLeaveWindow);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    reducedMotionQuery.addEventListener("change", handleReducedMotionChange);

    return () => {
      stopLoop();
      resetMagneticTarget();
      root.classList.remove("has-custom-cursor");

      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointerup", handlePointerUp);
      document.removeEventListener("mouseover", handleMouseOver);
      document.removeEventListener("mouseout", handleMouseOut);
      document.removeEventListener("mouseleave", handleMouseLeaveWindow);
      window.removeEventListener("blur", handleMouseLeaveWindow);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      reducedMotionQuery.removeEventListener(
        "change",
        handleReducedMotionChange,
      );

      gsap.killTweensOf([cursor, anchor, nib, pill]);
    };
  }, [isEnabled]);

  return {
    isEnabled,
    rootRef,
    anchorRef,
    nibRef,
    pillRef,
    labelRef,
  };
}
