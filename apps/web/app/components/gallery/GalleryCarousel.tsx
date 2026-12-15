"use client";

import Link from "next/link";
import Image from "next/image";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  ArrowUpRight01Icon,
  Cancel01Icon,
  PauseIcon,
  PlayIcon,
} from "@hugeicons/core-free-icons";

import type { GalleryCard } from "./GalleryGrid";

type GalleryCarouselProps = {
  items: GalleryCard[];
};

const AUTOPLAY_INTERVAL = 6500;
const SWIPE_THRESHOLD = 52;

const CONTROL_BUTTON_CLASSES =
  "portfolio-control";

function ExternalArrow() {
  return (
    <HugeiconsIcon
      icon={ArrowUpRight01Icon}
      size={16}
      strokeWidth={1.7}
      aria-hidden="true"
    />
  );
}

export function GalleryCarousel({ items }: GalleryCarouselProps) {
  const total = items.length;

  const [activeIndex, setActiveIndex] = useState(0);
  const [preview, setPreview] = useState<GalleryCard | null>(null);
  const [autoplayEnabled, setAutoplayEnabled] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pointerStart = useRef<{ x: number; y: number } | null>(null);
  const dragged = useRef(false);

  const resolvedActiveIndex =
    total === 0 ? 0 : Math.min(activeIndex, total - 1);

  const activeItem = items[resolvedActiveIndex] ?? items[0];

  const goTo = useCallback(
    (index: number) => {
      if (total === 0) return;

      setActiveIndex(((index % total) + total) % total);
    },
    [total],
  );

  const step = useCallback(
    (direction: number) => {
      setActiveIndex((current) =>
        total === 0 ? 0 : (current + direction + total) % total,
      );
    },
    [total],
  );

  /* =========================================================
     REDUCED MOTION
     ========================================================= */

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(media.matches);

    update();
    media.addEventListener("change", update);

    return () => media.removeEventListener("change", update);
  }, []);

  /* =========================================================
     AUTOPLAY — only while the carousel is visible and idle
     ========================================================= */

  useEffect(() => {
    const node = stageRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.35 },
    );

    observer.observe(node);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (
      total < 2 ||
      !autoplayEnabled ||
      reducedMotion ||
      isHovered ||
      isFocused ||
      preview !== null ||
      !isInView
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % total);
    }, AUTOPLAY_INTERVAL);

    return () => window.clearInterval(timer);
  }, [
    activeIndex,
    total,
    autoplayEnabled,
    reducedMotion,
    isHovered,
    isFocused,
    preview,
    isInView,
  ]);

  /* =========================================================
     PREVIEW DIALOG
     ========================================================= */

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (preview && !dialog.open) {
      dialog.showModal();
    } else if (!preview && dialog.open) {
      dialog.close();
    }
  }, [preview]);

  /* =========================================================
     KEYBOARD
     ========================================================= */

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (total < 2) return;

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      step(-1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      step(1);
    } else if (event.key === "Home") {
      event.preventDefault();
      goTo(0);
    } else if (event.key === "End") {
      event.preventDefault();
      goTo(total - 1);
    }
  };

  /* =========================================================
     DRAG / SWIPE
     ========================================================= */

  const handlePointerDown = (
    event: React.PointerEvent<HTMLDivElement>,
  ) => {
    if (total < 2) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;

    pointerStart.current = { x: event.clientX, y: event.clientY };
    dragged.current = false;
  };

  const handlePointerMove = (
    event: React.PointerEvent<HTMLDivElement>,
  ) => {
    const start = pointerStart.current;
    if (!start) return;

    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;

    if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) {
      dragged.current = true;
    }
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    const start = pointerStart.current;
    pointerStart.current = null;

    if (!start || total < 2) return;

    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;

    if (
      Math.abs(dx) >= SWIPE_THRESHOLD &&
      Math.abs(dx) > Math.abs(dy) * 1.2
    ) {
      if (dx < 0) {
        step(1);
      } else {
        step(-1);
      }
    }
  };

  const handleClickCapture = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!dragged.current) return;

    dragged.current = false;
    event.preventDefault();
    event.stopPropagation();
  };

  if (!activeItem) {
    return null;
  }

  return (
    <div className="relative">
      {/* =====================================================
          STAGE
          ===================================================== */}

      <div
        ref={stageRef}
        role="region"
        aria-roledescription="carousel"
        aria-label="Creative gallery carousel"
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          pointerStart.current = null;
        }}
        onPointerLeave={() => {
          pointerStart.current = null;
        }}
        onClickCapture={handleClickCapture}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onFocusCapture={() => setIsFocused(true)}
        onBlurCapture={(event) => {
          if (
            !event.currentTarget.contains(
              event.relatedTarget as Node | null,
            )
          ) {
            setIsFocused(false);
          }
        }}
        className="gallery-showcase"
      >
        <div className="gallery-showcase-main">
          <div className="gallery-showcase-image">
            <Image
              key={activeItem.id}
              src={activeItem.imageUrl}
              alt={activeItem.imageAlt}
              fill
              unoptimized={activeItem.imageUrl.startsWith("/api/")}
              sizes="(min-width: 768px) 66vw, 100vw"
              loading="eager"
              draggable={false}
              className="gallery-showcase-artwork"
            />
            <button
              type="button"
              aria-label={`Enlarge ${activeItem.title}`}
              data-cursor="view"
              onClick={() => setPreview(activeItem)}
              className="gallery-showcase-preview"
            >
              <span aria-hidden="true">+</span>
              <span className="sr-only">Open image preview</span>
            </button>
            {activeItem.linkUrl &&
              (activeItem.linkUrl.startsWith("/") ? (
                <Link
                  href={activeItem.linkUrl}
                  aria-label={`Open ${activeItem.title}`}
                  className="gallery-showcase-external"
                >
                  <ExternalArrow />
                </Link>
              ) : (
                <a
                  href={activeItem.linkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open ${activeItem.title} in a new tab`}
                  data-cursor="open"
                  className="gallery-showcase-external"
                >
                  <ExternalArrow />
                </a>
              ))}
          </div>
        </div>

        <div className="gallery-showcase-info">
          <div>
            <p className="gallery-showcase-kicker">
              <span aria-hidden="true" />
              {activeItem.category ?? "Visual experiment"}
            </p>
            <h3 className="gallery-showcase-title">{activeItem.title}</h3>
            <p className="gallery-showcase-description">
              {activeItem.description ??
                "A visual note from the studio archive, exploring ideas beyond the brief."}
            </p>
            <div
              className="gallery-showcase-progress"
              role="progressbar"
              aria-label="Gallery progress"
              aria-valuemin={1}
              aria-valuemax={total}
              aria-valuenow={resolvedActiveIndex + 1}
            >
              <span
                style={{
                  width: `${((resolvedActiveIndex + 1) / total) * 100}%`,
                }}
              />
            </div>
          </div>

          <div className="gallery-showcase-navigation">
            <div className="gallery-showcase-current" aria-hidden="true">
              <span>{String(resolvedActiveIndex + 1).padStart(2, "0")}</span>
              <span className="gallery-showcase-current-line" />
              <span>{String(total).padStart(2, "0")}</span>
            </div>
            <div className="gallery-showcase-actions">
              {total > 1 && !reducedMotion && (
                <button
                  type="button"
                  aria-label={autoplayEnabled ? "Pause slideshow" : "Play slideshow"}
                  onClick={() => setAutoplayEnabled((enabled) => !enabled)}
                  className={CONTROL_BUTTON_CLASSES}
                >
                  <HugeiconsIcon
                    icon={autoplayEnabled ? PauseIcon : PlayIcon}
                    size={15}
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                </button>
              )}
              {total > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous image"
                    onClick={() => step(-1)}
                    className={CONTROL_BUTTON_CLASSES}
                  >
                    <HugeiconsIcon
                      icon={ArrowLeft01Icon}
                      size={17}
                      strokeWidth={1.8}
                      aria-hidden="true"
                    />
                  </button>
                  <button
                    type="button"
                    aria-label="Next image"
                    onClick={() => step(1)}
                    className={CONTROL_BUTTON_CLASSES}
                  >
                    <HugeiconsIcon
                      icon={ArrowRight01Icon}
                      size={17}
                      strokeWidth={1.8}
                      aria-hidden="true"
                    />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {total > 1 && (
          <nav
            className="gallery-showcase-thumbnails"
            aria-label="Choose a gallery image"
          >
            {items.map((item, index) => {
              const isActive = index === resolvedActiveIndex;

              return (
                <button
                  key={item.id}
                  type="button"
                  aria-label={`Show image ${index + 1}: ${item.title}`}
                  aria-current={isActive ? "true" : undefined}
                  onClick={() => goTo(index)}
                  className={`gallery-showcase-thumbnail${isActive ? " is-active" : ""}`}
                >
                  <Image
                    src={item.imageUrl}
                    alt=""
                    width={92}
                    height={62}
                    unoptimized={item.imageUrl.startsWith("/api/")}
                    sizes="(min-width: 768px) 92px, 74px"
                    loading="lazy"
                  />
                  <span>{String(index + 1).padStart(2, "0")}</span>
                </button>
              );
            })}
          </nav>
        )}
      </div>

      <p className="sr-only" aria-live="polite" aria-atomic="true">
        Image {resolvedActiveIndex + 1} of {total}: {activeItem.title}
      </p>

      {/* =====================================================
          PREVIEW
          ===================================================== */}

      <dialog
        ref={dialogRef}
        aria-label={
          preview ? `Image preview: ${preview.title}` : "Image preview"
        }
        onClose={() => setPreview(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) setPreview(null);
        }}
        className="fixed inset-0 m-auto max-h-[92vh] w-[min(94vw,1100px)] overflow-visible bg-transparent p-0 text-white backdrop:bg-black/85 backdrop:backdrop-blur-sm"
      >
        {preview && (
          <div className="relative flex max-h-[92vh] flex-col items-center">
            <button
              type="button"
              autoFocus
              aria-label="Close image preview"
              onClick={() => setPreview(null)}
              className="absolute -right-2 -top-2 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-[var(--portfolio-surface)] text-[var(--portfolio-text-primary)] shadow-lg transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--portfolio-accent)] focus-visible:ring-offset-2 sm:-right-3 sm:-top-3"
            >
              <HugeiconsIcon
                icon={Cancel01Icon}
                size={20}
                strokeWidth={1.8}
                aria-hidden="true"
              />
            </button>

            <div className="w-full overflow-hidden rounded-2xl bg-[#0b0b0b] shadow-2xl">
              <Image
                src={preview.imageUrl}
                alt={preview.imageAlt}
                width={1920}
                height={1080}
                unoptimized={preview.imageUrl.startsWith("/api/")}
                sizes="94vw"
                className="mx-auto max-h-[76vh] w-auto max-w-full object-contain sm:max-h-[80vh]"
              />

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 px-5 py-4">
                <div>
                  <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-white/45">
                    {preview.category ?? "Visual experiment"}
                  </p>
                  <p className="mt-1 font-display text-lg font-medium tracking-[-0.02em] text-white">
                    {preview.title}
                  </p>
                </div>

                {preview.linkUrl &&
                  (preview.linkUrl.startsWith("/") ? (
                    <Link
                      href={preview.linkUrl}
                      className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-xs font-medium text-white transition hover:border-white/50 hover:bg-white/5"
                    >
                      Open project
                      <ExternalArrow />
                    </Link>
                  ) : (
                    <a
                      href={preview.linkUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-xs font-medium text-white transition hover:border-white/50 hover:bg-white/5"
                    >
                      Open link
                      <ExternalArrow />
                    </a>
                  ))}
              </div>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
