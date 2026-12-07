import Link from "next/link";

import { GalleryCarousel } from "../gallery/GalleryCarousel";
import type { GalleryCard } from "../gallery/GalleryGrid";

export function GallerySection({
  items,
}: {
  items: GalleryCard[];
}) {
  if (items.length === 0) {
    return null;
  }

  return (
    <section
      id="gallery"
      aria-labelledby="gallery-section-title"
      className="portfolio-section relative overflow-x-clip"
    >
      <div className="portfolio-container">
        <div className="mb-12 flex flex-col gap-5 sm:mb-16 sm:flex-row sm:items-end sm:justify-between lg:mb-20">
          <div className="portfolio-narrow">
            <p className="portfolio-eyebrow mb-4">
              Selected visual experiments
            </p>
            <h2
              id="gallery-section-title"
              className="portfolio-heading"
            >
              A creative <span className="text-[var(--portfolio-text-muted)]">canvas.</span>
            </h2>
            <p className="portfolio-body mt-4 max-w-[520px]">
              A curated selection of visual explorations, concepts, and design experiments.
            </p>
          </div>
          <Link
            href="/gallery"
            className="portfolio-button-link"
          >
            Explore the gallery <span aria-hidden="true" className="text-[var(--portfolio-accent)]">↗</span>
          </Link>
        </div>
        <GalleryCarousel items={items} />
      </div>
    </section>
  );
}
