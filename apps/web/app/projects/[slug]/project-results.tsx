"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Container, Heading } from "@portfolio/ui";

gsap.registerPlugin(ScrollTrigger);

export function ProjectResults({ results }: { results: string[] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const items = results.map((result) => result.trim()).filter(Boolean);

  useGSAP(() => {
    const section = sectionRef.current;
    if (!section || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rows = section.querySelectorAll<HTMLElement>("[data-result]");
    ScrollTrigger.batch(rows, {
      start: "top 90%",
      once: true,
      onEnter: (elements) => gsap.fromTo(elements,
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.5, stagger: 0.06, ease: "power3.out", overwrite: true },
      ),
    });
    requestAnimationFrame(() => ScrollTrigger.refresh());
  }, { scope: sectionRef });

  if (items.length === 0) return null;

  return (
    <section ref={sectionRef} className="border-t border-[var(--portfolio-border)] bg-[var(--portfolio-background)] py-[var(--portfolio-space-10)] text-[var(--portfolio-text-primary)] sm:py-[var(--portfolio-space-11)] lg:py-[var(--portfolio-space-13)]">
      <Container style={{ maxWidth: "var(--portfolio-content-wide)" }}>
        <header className="grid gap-4 lg:grid-cols-[0.7fr_1.3fr] lg:items-end lg:gap-8">
          <p className="font-display text-[var(--portfolio-text-caption)] font-medium uppercase tracking-[var(--portfolio-tracking-caption)] text-[var(--portfolio-text-muted)]">Results</p>
          <Heading level="h2" className="max-w-[var(--portfolio-content-compact)] text-[clamp(2rem,5vw,4rem)] leading-[0.96] tracking-[-0.05em]">
            Project <span className="font-normal text-[var(--portfolio-text-muted)]">outcomes.</span>
          </Heading>
        </header>

        <ol className="mt-[var(--portfolio-space-8)] border-t border-[var(--portfolio-border)] lg:mt-[var(--portfolio-space-10)]">
          {items.map((result, index) => (
            <li key={`${index}-${result}`} data-result className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-4 gap-y-2 border-b border-[var(--portfolio-border)] py-[var(--portfolio-space-5)] sm:grid-cols-[3.5rem_minmax(0,1fr)] sm:gap-x-6 sm:py-[var(--portfolio-space-6)] lg:grid-cols-[5rem_minmax(0,1fr)] lg:gap-x-[var(--portfolio-space-8)] lg:py-[var(--portfolio-space-7)]">
              <span aria-hidden="true" className="pt-1 font-display text-[var(--portfolio-text-caption)] font-medium tracking-[var(--portfolio-tracking-caption)] text-[var(--portfolio-accent)]">{String(index + 1).padStart(2, "0")}</span>
              <p className="max-w-[var(--portfolio-content-compact)] font-display text-[var(--portfolio-text-h4)] leading-[var(--portfolio-leading-h4)] tracking-[var(--portfolio-tracking-h4)] text-[var(--portfolio-text-primary)]">{result}</p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
