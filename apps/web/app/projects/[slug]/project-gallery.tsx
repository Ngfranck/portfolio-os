"use client";

import Image from "next/image";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Container, Heading, Text } from "@portfolio/ui";

gsap.registerPlugin(ScrollTrigger);

type GalleryImageItem = string | { url: string; alt?: string; title?: string };

type MainVisualImage = { url: string; alt?: string; title?: string };

export function ProjectMainVisual({ image, title }: { image?: MainVisualImage; title: string }) {
  if (!image?.url.trim()) return null;

  return (
    <section aria-label={`${title} main project visual`} className="px-[var(--portfolio-space-4)] pb-[var(--portfolio-space-8)] sm:px-[var(--portfolio-space-6)] sm:pb-[var(--portfolio-space-9)] lg:px-[var(--portfolio-space-8)] lg:pb-[var(--portfolio-space-10)]">
      <figure className="mx-auto max-w-[var(--portfolio-content-wide)]">
        <div className="relative aspect-[4/3] overflow-hidden rounded-[var(--portfolio-image-radius)] bg-[var(--portfolio-surface)] sm:aspect-[16/9]">
          <Image
            src={image.url}
            alt={image.alt || `${title} project`}
            fill
            priority
            unoptimized={image.url.startsWith("/api/")}
            className="object-cover"
          />
        </div>
        {image.title && <figcaption className="mt-3 font-body text-[var(--portfolio-text-caption)] leading-[var(--portfolio-leading-caption)] text-[var(--portfolio-text-muted)]">{image.title}</figcaption>}
      </figure>
    </section>
  );
}

export function ProjectGallery({ images, title }: { images: GalleryImageItem[]; title: string }) {
  const sectionRef = useRef<HTMLElement>(null);
  const normalized = images
    .map((image) => typeof image === "string"
      ? { url: image, alt: "", title: "" }
      : { url: image.url, alt: image.alt ?? "", title: image.title ?? "" })
    .filter((image) => image.url.trim());

  useGSAP(() => {
    const section = sectionRef.current;
    if (!section || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const items = section.querySelectorAll<HTMLElement>("[data-showcase-item]");
    ScrollTrigger.batch(items, {
      start: "top 90%",
      once: true,
      onEnter: (elements) => gsap.fromTo(elements,
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.55, stagger: 0.06, ease: "power3.out", overwrite: true },
      ),
    });
    requestAnimationFrame(() => ScrollTrigger.refresh());
  }, { scope: sectionRef });

  if (normalized.length === 0) return null;

  return (
    <section ref={sectionRef} aria-labelledby="project-showcase-title" className="border-t border-[var(--portfolio-border)] bg-[var(--portfolio-background)] py-[var(--portfolio-space-9)] text-[var(--portfolio-text-primary)] sm:py-[var(--portfolio-space-10)] lg:py-[var(--portfolio-space-11)]">
      <Container style={{ maxWidth: "var(--portfolio-content-wide)" }}>
        <header className="mb-[var(--portfolio-space-7)] grid gap-4 sm:mb-[var(--portfolio-space-9)] lg:grid-cols-[1fr_0.7fr] lg:items-end lg:gap-[var(--portfolio-space-8)]">
          <div data-showcase-item>
            <p className="font-display text-[var(--portfolio-text-caption)] font-medium uppercase tracking-[var(--portfolio-tracking-caption)] text-[var(--portfolio-text-muted)]">Project Gallery</p>
            <div id="project-showcase-title">
              <Heading level="h2" className="mt-4 text-[clamp(2rem,5vw,4rem)] leading-[0.96] tracking-[-0.05em]">
                A closer <span className="font-normal text-[var(--portfolio-text-muted)]">look.</span>
              </Heading>
            </div>
          </div>
          <div data-showcase-item>
            <Text size="body" className="max-w-[var(--portfolio-content-narrow)] text-[var(--portfolio-text-secondary)]">
              Selected views from {title}.
            </Text>
          </div>
        </header>

        <div className="grid grid-cols-1 gap-x-[var(--portfolio-space-5)] gap-y-[var(--portfolio-space-7)] sm:grid-cols-2 sm:gap-x-[var(--portfolio-space-6)] sm:gap-y-[var(--portfolio-space-8)]">
          {normalized.map((image, index) => (
            <GalleryImage key={`${image.url}-${index}`} src={image.url} alt={image.alt || `${title} project view ${index + 1}`} caption={image.title || image.alt} aspect={index === 0 ? "aspect-[4/3]" : "aspect-[4/3]"} />
          ))}
        </div>
      </Container>
    </section>
  );
}

function GalleryImage({ src, alt, caption, aspect, priority = false }: { src: string; alt: string; caption?: string; aspect: string; priority?: boolean }) {
  return (
    <figure data-showcase-item className="min-w-0">
      <div className={`group relative ${aspect} overflow-hidden rounded-[var(--portfolio-image-radius)] bg-[var(--portfolio-surface)]`}>
        <Image
          src={src}
          alt={alt}
          fill
          unoptimized={src.startsWith("/api/")}
          loading={priority ? "eager" : "lazy"}
          className="object-cover transition-transform duration-[var(--portfolio-motion-slow)] ease-out group-hover:scale-[1.02]"
        />
      </div>
      {caption && <figcaption className="mt-3 font-body text-[var(--portfolio-text-caption)] leading-[var(--portfolio-leading-caption)] text-[var(--portfolio-text-muted)]">{caption}</figcaption>}
    </figure>
  );
}
