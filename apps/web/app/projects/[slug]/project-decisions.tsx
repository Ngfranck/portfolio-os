"use client";

import Image from "next/image";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Container, Heading } from "@portfolio/ui";
import type { CaseStudyDecision } from "./case-study.types";

gsap.registerPlugin(ScrollTrigger);

export function ProjectDecisions({ decisions }: { decisions: CaseStudyDecision[] }) {
  const ref = useRef<HTMLElement>(null);
  const editorialDecisions = decisions
    .map((decision) => ({
      decision,
      images: decision.images?.length
        ? decision.images.filter((image) => image.url.trim())
        : decision.image?.trim()
          ? [{ url: decision.image, alt: decision.alt || decision.heading }]
          : [],
    }))
    .filter(({ decision, images }) => decision.body.trim() && images.length > 0);
  useGSAP(() => {
    const section = ref.current;
    if (!section || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const items = section.querySelectorAll<HTMLElement>("[data-decision]");
    ScrollTrigger.batch(items, {
      start: "top 90%",
      once: true,
      onEnter: (elements) => gsap.fromTo(elements,
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.55, stagger: 0.07, ease: "power3.out", overwrite: true },
      ),
    });
  }, { scope: ref });

  if (editorialDecisions.length === 0) return null;

  return (
    <section ref={ref} className="border-t border-[var(--portfolio-border)] bg-[var(--portfolio-background)] py-[var(--portfolio-space-10)] text-[var(--portfolio-text-primary)] sm:py-[var(--portfolio-space-11)] lg:py-[var(--portfolio-space-13)]">
      <Container style={{ maxWidth: "var(--portfolio-content-wide)" }}>
        <header data-decision className="mb-[var(--portfolio-space-8)] max-w-[var(--portfolio-content-compact)] sm:mb-[var(--portfolio-space-9)]">
          <p className="font-display text-[var(--portfolio-text-caption)] font-medium uppercase tracking-[var(--portfolio-tracking-caption)] text-[var(--portfolio-text-muted)]">Design Decisions</p>
          <Heading level="h2" className="mt-4 text-[clamp(2rem,5vw,4rem)] leading-[0.96] tracking-[-0.05em]">
            Choices that <span className="font-normal text-[var(--portfolio-text-muted)]">shaped the work.</span>
          </Heading>
        </header>

        <div className="border-t border-[var(--portfolio-border)]">
          {editorialDecisions.map(({ decision, images }, index) => {
            return (
              <article key={`${decision.heading}-${index}`} data-decision className="grid gap-[var(--portfolio-space-6)] border-b border-[var(--portfolio-border)] py-[var(--portfolio-space-7)] sm:py-[var(--portfolio-space-9)] lg:grid-cols-[0.82fr_1.18fr] lg:items-start lg:gap-[var(--portfolio-space-10)] lg:py-[var(--portfolio-space-10)]">
                <div className={`grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-4 sm:grid-cols-[3.5rem_minmax(0,1fr)] sm:gap-x-6 ${index % 2 === 1 ? "lg:order-2" : "lg:order-1"}`}>
                  <span aria-hidden="true" className="pt-1 font-display text-[var(--portfolio-text-caption)] font-medium tracking-[var(--portfolio-tracking-caption)] text-[var(--portfolio-accent)]">{decision.number || String(index + 1).padStart(2, "0")}</span>
                  <div>
                    {decision.label && <p className="font-display text-[var(--portfolio-text-caption)] font-medium uppercase tracking-[var(--portfolio-tracking-caption)] text-[var(--portfolio-text-muted)]">{decision.label}</p>}
                    <Heading level="h3" className="mt-2 text-[clamp(1.75rem,3.5vw,3rem)] leading-[1] tracking-[-0.045em]">{decision.heading}</Heading>
                    {decision.subheading && <p className="mt-3 font-display text-[var(--portfolio-text-body-lg)] leading-[var(--portfolio-leading-body-lg)] text-[var(--portfolio-text-primary)]">{decision.subheading}</p>}
                    <p className="mt-4 max-w-[var(--portfolio-content-compact)] font-body text-[var(--portfolio-text-body)] leading-[var(--portfolio-leading-body)] text-[var(--portfolio-text-secondary)]">{decision.body}</p>
                    {decision.proof && <p className="mt-4 max-w-[var(--portfolio-content-compact)] border-l border-[var(--portfolio-border-strong)] pl-4 font-body text-[var(--portfolio-text-small)] leading-[var(--portfolio-leading-small)] text-[var(--portfolio-text-secondary)]">{decision.proof}</p>}
                    {decision.quote && (
                      <blockquote className="mt-[var(--portfolio-space-6)] border-l border-[var(--portfolio-accent)] pl-4 sm:mt-[var(--portfolio-space-7)]">
                        <p className="font-display text-[var(--portfolio-text-body-lg)] leading-[var(--portfolio-leading-body-lg)] text-[var(--portfolio-text-primary)]">“{decision.quote.text}”</p>
                        {decision.quote.translation && <p className="mt-2 font-body text-[var(--portfolio-text-caption)] leading-[var(--portfolio-leading-caption)] text-[var(--portfolio-text-muted)]">{decision.quote.translation}</p>}
                      </blockquote>
                    )}
                  </div>
                </div>

                {images.length > 0 && (
                  <div className={`grid gap-[var(--portfolio-space-4)] sm:gap-[var(--portfolio-space-5)] ${images.length > 1 ? "sm:grid-cols-2" : ""} ${index % 2 === 1 ? "lg:order-1" : "lg:order-2"}`}>
                    {images.map((image, imageIndex) => (
                      <figure key={`${image.url}-${imageIndex}`} className={`min-w-0 ${imageIndex === 0 && images.length > 1 ? "sm:col-span-2" : ""}`}>
                      <div className={`relative overflow-hidden rounded-[var(--portfolio-image-radius)] bg-[var(--portfolio-surface)] ${imageIndex === 0 ? "aspect-[4/3] sm:aspect-[16/10]" : "aspect-[4/3]"}`}>
                        <Image
                          src={image.url}
                          alt={image.alt || decision.heading}
                          fill
                          unoptimized={image.url.startsWith("/api/")}
                          loading="lazy"
                          className="object-cover"
                        />
                      </div>
                        {(image.title || image.alt) && <figcaption className="mt-3 font-body text-[var(--portfolio-text-caption)] leading-[var(--portfolio-leading-caption)] text-[var(--portfolio-text-muted)]">{image.title || image.alt}</figcaption>}
                      </figure>
                    ))}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
