"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Container, Heading } from "@portfolio/ui";
import type { CaseStudyFigure } from "./case-study.types";

gsap.registerPlugin(ScrollTrigger);

type Figures = { heading: string; items: CaseStudyFigure[] };

export function ProjectFigures({ figures }: { figures?: Figures }) {
  const ref = useRef<HTMLElement>(null);
  const items = figures?.items.filter((item) => item.value.trim() && item.label.trim()) ?? [];

  useGSAP(() => {
    const section = ref.current;
    if (!section || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const metrics = section.querySelectorAll<HTMLElement>("[data-figure]");
    ScrollTrigger.batch(metrics, {
      start: "top 90%",
      once: true,
      onEnter: (elements) => gsap.fromTo(elements,
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.5, stagger: 0.06, ease: "power3.out", overwrite: true },
      ),
    });
  }, { scope: ref });

  if (!figures || items.length === 0) return null;

  return (
    <section ref={ref} className="border-t border-[var(--portfolio-border)] bg-[var(--portfolio-surface)] py-[var(--portfolio-space-10)] text-[var(--portfolio-text-primary)] sm:py-[var(--portfolio-space-11)] lg:py-[var(--portfolio-space-13)]">
      <Container style={{ maxWidth: "var(--portfolio-content-wide)" }}>
        <header data-figure className="max-w-[var(--portfolio-content-compact)]">
          <p className="font-display text-[var(--portfolio-text-caption)] font-medium uppercase tracking-[var(--portfolio-tracking-caption)] text-[var(--portfolio-text-muted)]">In Numbers</p>
          <Heading level="h2" className="mt-4 text-[clamp(2rem,4.8vw,3.8rem)] leading-[0.96] tracking-[-0.05em]">{figures.heading}</Heading>
        </header>
        <dl className={`mt-[var(--portfolio-space-8)] grid gap-x-[var(--portfolio-space-8)] gap-y-[var(--portfolio-space-7)] border-t border-[var(--portfolio-border)] pt-[var(--portfolio-space-5)] sm:grid-cols-2 lg:mt-[var(--portfolio-space-10)] ${items.length > 2 ? "lg:grid-cols-4" : "lg:grid-cols-2"}`}>
          {items.map((item) => (
            <div key={item.label} data-figure className="min-w-0">
              <dt className="font-display text-[clamp(2.75rem,7vw,5.5rem)] font-semibold leading-[0.9] tracking-[-0.06em]">
                {item.value}
                {item.unit && <span className="ml-2 text-[0.42em] font-medium tracking-[-0.03em] text-[var(--portfolio-text-muted)]">{item.unit}</span>}
              </dt>
              <dd className="mt-4 max-w-[var(--portfolio-content-narrow)] font-body text-[var(--portfolio-text-small)] leading-[var(--portfolio-leading-small)] text-[var(--portfolio-text-secondary)]">{item.label}</dd>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  );
}
