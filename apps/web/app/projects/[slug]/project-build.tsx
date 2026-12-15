"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Container, Heading } from "@portfolio/ui";
import type { CaseStudyBuild } from "./case-study.types";

gsap.registerPlugin(ScrollTrigger);

export function ProjectBuild({ build }: { build?: CaseStudyBuild }) {
  const ref = useRef<HTMLElement>(null);
  useGSAP(() => {
    const section = ref.current;
    if (!section || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const items = section.querySelectorAll<HTMLElement>("[data-build]");
    ScrollTrigger.batch(items, {
      start: "top 90%",
      once: true,
      onEnter: (elements) => gsap.fromTo(elements,
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.5, stagger: 0.06, ease: "power3.out", overwrite: true },
      ),
    });
  }, { scope: ref });

  if (!build || build.notes.length === 0) return null;

  return (
    <section ref={ref} className="border-t border-[var(--portfolio-border)] bg-[var(--portfolio-background)] py-[var(--portfolio-space-10)] text-[var(--portfolio-text-primary)] sm:py-[var(--portfolio-space-11)] lg:py-[var(--portfolio-space-13)]">
      <Container style={{ maxWidth: "var(--portfolio-content-wide)" }}>
        <header data-build className="grid gap-5 lg:grid-cols-[0.8fr_1.2fr] lg:items-end lg:gap-[var(--portfolio-space-8)]">
          <p className="font-display text-[var(--portfolio-text-caption)] font-medium uppercase tracking-[var(--portfolio-tracking-caption)] text-[var(--portfolio-text-muted)]">Build</p>
          <div>
            <Heading level="h2" className="text-[clamp(2rem,4.8vw,3.8rem)] leading-[0.96] tracking-[-0.05em]">{build.heading}</Heading>
            <p className="mt-4 max-w-[var(--portfolio-content-compact)] font-body text-[var(--portfolio-text-body)] leading-[var(--portfolio-leading-body)] text-[var(--portfolio-text-secondary)]">{build.body}</p>
          </div>
        </header>

        <ol className="mt-[var(--portfolio-space-8)] border-t border-[var(--portfolio-border)] lg:mt-[var(--portfolio-space-10)]">
          {build.notes.map((note, index) => (
            <li key={`${note.title}-${index}`} data-build className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-4 gap-y-2 border-b border-[var(--portfolio-border)] py-[var(--portfolio-space-5)] sm:grid-cols-[3.5rem_minmax(0,0.7fr)_1.3fr] sm:gap-x-6 sm:py-[var(--portfolio-space-6)] lg:gap-x-[var(--portfolio-space-7)]">
              <span aria-hidden="true" className="pt-1 font-display text-[var(--portfolio-text-caption)] tracking-[var(--portfolio-tracking-caption)] text-[var(--portfolio-text-muted)]">{String(index + 1).padStart(2, "0")}</span>
              <h3 className="font-display text-[var(--portfolio-text-body-lg)] font-medium leading-[var(--portfolio-leading-body-lg)]">{note.title}</h3>
              <p className="col-start-2 mt-1 font-body text-[var(--portfolio-text-small)] leading-[var(--portfolio-leading-small)] text-[var(--portfolio-text-secondary)] sm:col-start-auto sm:mt-0">{note.text}</p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
