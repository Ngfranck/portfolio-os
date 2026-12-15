"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Container, Heading } from "@portfolio/ui";
import type { CaseStudyVisualSystem } from "./case-study.types";

gsap.registerPlugin(ScrollTrigger);

export function ProjectSystem({ system }: { system?: CaseStudyVisualSystem }) {
  const ref = useRef<HTMLElement>(null);
  const hasSamples = Boolean(system && (system.colors.length > 0 || system.fonts.length > 0));

  useGSAP(() => {
    const section = ref.current;
    if (!section || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const items = section.querySelectorAll<HTMLElement>("[data-system]");
    ScrollTrigger.batch(items, {
      start: "top 90%",
      once: true,
      onEnter: (elements) => gsap.fromTo(elements,
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.5, stagger: 0.06, ease: "power3.out", overwrite: true },
      ),
    });
  }, { scope: ref });

  if (!system || (!system.body.trim() && !hasSamples)) return null;

  return (
    <section ref={ref} className="border-t border-[var(--portfolio-border)] bg-[var(--portfolio-surface)] py-[var(--portfolio-space-10)] text-[var(--portfolio-text-primary)] sm:py-[var(--portfolio-space-11)] lg:py-[var(--portfolio-space-13)]">
      <Container style={{ maxWidth: "var(--portfolio-content-wide)" }}>
        <div className="grid gap-[var(--portfolio-space-8)] lg:grid-cols-[0.78fr_1.22fr] lg:gap-[var(--portfolio-space-11)]">
          <div data-system>
            <p className="font-display text-[var(--portfolio-text-caption)] font-medium uppercase tracking-[var(--portfolio-tracking-caption)] text-[var(--portfolio-text-muted)]">Visual System</p>
            <Heading level="h2" className="mt-4 text-[clamp(2rem,4.8vw,3.8rem)] leading-[0.96] tracking-[-0.05em]">{system.heading}</Heading>
            {system.body.trim() && <p className="mt-5 max-w-[var(--portfolio-content-compact)] font-body text-[var(--portfolio-text-body)] leading-[var(--portfolio-leading-body)] text-[var(--portfolio-text-secondary)]">{system.body}</p>}

            {system.fonts.length > 0 && (
              <div className="mt-[var(--portfolio-space-8)] border-t border-[var(--portfolio-border)]">
                {system.fonts.map((font) => (
                  <div key={`${font.use}-${font.name}`} data-system className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4 border-b border-[var(--portfolio-border)] py-[var(--portfolio-space-5)]">
                    <div>
                      <p className="font-display text-[var(--portfolio-text-caption)] font-medium uppercase tracking-[var(--portfolio-tracking-caption)] text-[var(--portfolio-text-muted)]">{font.use}</p>
                      <p className={`mt-2 text-[var(--portfolio-text-primary)] ${font.style === "display" ? "text-[var(--portfolio-text-h2)] leading-[var(--portfolio-leading-h2)] tracking-[var(--portfolio-tracking-h2)]" : font.style === "heading" ? "text-[var(--portfolio-text-h4)] leading-[var(--portfolio-leading-h4)] tracking-[var(--portfolio-tracking-h4)]" : font.style === "body" ? "text-[var(--portfolio-text-body)] leading-[var(--portfolio-leading-body)]" : "text-[var(--portfolio-text-caption)] leading-[var(--portfolio-leading-caption)]"}`} style={{ fontFamily: font.name }}>{font.sample}</p>
                      <p className="mt-1 font-body text-[var(--portfolio-text-caption)] text-[var(--portfolio-text-muted)]">{font.name}</p>
                    </div>
                    <p aria-hidden="true" className="font-display text-[var(--portfolio-text-h3)] leading-[var(--portfolio-leading-h3)] tracking-[var(--portfolio-tracking-h3)] text-[var(--portfolio-text-secondary)]" style={{ fontFamily: font.name }}>Aa</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {system.colors.length > 0 && (
            <div data-system className="grid grid-cols-2 gap-x-[var(--portfolio-space-4)] gap-y-[var(--portfolio-space-6)] sm:grid-cols-3 lg:grid-cols-4">
              {system.colors.map((color) => (
                <figure key={color.name} className="min-w-0">
                  <div className="aspect-[4/3] rounded-[var(--portfolio-radius-md)] border border-[var(--portfolio-border)]" style={{ backgroundColor: color.hex }} />
                  <figcaption className="mt-3 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
                    <span className="font-display text-[var(--portfolio-text-caption)] font-medium text-[var(--portfolio-text-primary)]">{color.name}</span>
                    <span className="font-body text-[0.7rem] uppercase tracking-[var(--portfolio-tracking-caption)] text-[var(--portfolio-text-muted)]">{color.hex}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}
