"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Container, Heading } from "@portfolio/ui";
import type { CaseStudyApproachStep, CaseStudyFact, CaseStudyOverview } from "./case-study.types";

gsap.registerPlugin(ScrollTrigger);

const storyFields = [
  { key: "context", label: "Context" },
  { key: "story", label: "Project Story" },
  { key: "challenge", label: "Challenge" },
  { key: "objective", label: "Objective" },
] as const;

export function ProjectStory({
  overview,
  metadata,
  approach = [],
}: {
  overview?: CaseStudyOverview;
  metadata: CaseStudyFact[];
  approach?: CaseStudyApproachStep[];
}) {
  const ref = useRef<HTMLElement>(null);
  const chapters = storyFields
    .map((field) => ({ ...field, body: overview?.[field.key]?.trim() }))
    .filter((chapter) => chapter.body);

  useGSAP(() => {
    const section = ref.current;
    if (!section || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const items = section.querySelectorAll<HTMLElement>("[data-story]");
    gsap.set(items, { opacity: 0, y: 18 });
    ScrollTrigger.batch(items, {
      start: "top 88%",
      once: true,
      onEnter: (elements) => gsap.to(elements, {
        opacity: 1,
        y: 0,
        duration: 0.55,
        stagger: 0.07,
        ease: "power3.out",
        overwrite: true,
      }),
    });
    requestAnimationFrame(() => ScrollTrigger.refresh());
  }, { scope: ref });

  if (chapters.length === 0 && approach.length === 0) return null;

  return (
    <section ref={ref} className="border-t border-[var(--portfolio-border)] bg-[var(--portfolio-background)] py-[var(--portfolio-space-10)] text-[var(--portfolio-text-primary)] sm:py-[var(--portfolio-space-11)] lg:py-[var(--portfolio-space-13)]">
      <Container style={{ maxWidth: "var(--portfolio-content-wide)" }}>
        <header className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-end lg:gap-[var(--portfolio-space-10)]">
          <div data-story>
            <p className="font-display text-[var(--portfolio-text-caption)] font-medium uppercase tracking-[var(--portfolio-tracking-caption)] text-[var(--portfolio-text-muted)]">The Story</p>
            <Heading level="h2" className="mt-4 max-w-[var(--portfolio-content-compact)] text-[clamp(2.25rem,5vw,4rem)] leading-[0.96] tracking-[-0.05em]">
              How it came <span className="font-normal text-[var(--portfolio-text-muted)]">together.</span>
            </Heading>
          </div>

          {metadata.length > 0 && (
            <dl data-story className="grid grid-cols-2 gap-x-6 gap-y-5 border-t border-[var(--portfolio-border)] pt-5 sm:grid-cols-3 lg:justify-self-end lg:border-t-0 lg:border-l lg:pl-[var(--portfolio-space-8)] lg:pt-0">
              {metadata.map((item) => (
                <div key={item.label} className="min-w-0">
                  <dt className="font-display text-[var(--portfolio-text-caption)] font-medium uppercase tracking-[var(--portfolio-tracking-caption)] text-[var(--portfolio-text-muted)]">{item.label}</dt>
                  <dd className="mt-2 break-words font-body text-[var(--portfolio-text-small)] leading-[var(--portfolio-leading-small)] text-[var(--portfolio-text-primary)]">{item.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </header>

        {chapters.length > 0 && (
          <div className="mt-[var(--portfolio-space-9)] border-t border-[var(--portfolio-border)] lg:mt-[var(--portfolio-space-11)]">
            {chapters.map((chapter, index) => (
              <article key={chapter.key} data-story className="grid grid-cols-[2rem_minmax(0,1fr)] gap-x-4 gap-y-3 border-b border-[var(--portfolio-border)] py-[var(--portfolio-space-6)] sm:grid-cols-[3rem_minmax(0,1fr)] sm:gap-x-6 sm:py-[var(--portfolio-space-7)] lg:grid-cols-[4rem_0.7fr_1.3fr] lg:items-start lg:gap-x-[var(--portfolio-space-8)] lg:py-[var(--portfolio-space-8)]">
                <span aria-hidden="true" className="pt-1 font-display text-[var(--portfolio-text-caption)] font-medium tracking-[var(--portfolio-tracking-caption)] text-[var(--portfolio-text-muted)]">{String(index + 1).padStart(2, "0")}</span>
                <h3 className="font-display text-[var(--portfolio-text-h4)] font-medium leading-[var(--portfolio-leading-h4)] tracking-[var(--portfolio-tracking-h4)]">{chapter.label}</h3>
                <p className="col-start-2 max-w-[var(--portfolio-content-compact)] font-body text-[var(--portfolio-text-body)] leading-[var(--portfolio-leading-body)] text-[var(--portfolio-text-secondary)] lg:col-start-auto">{chapter.body}</p>
              </article>
            ))}
          </div>
        )}

        {approach.length > 0 && (
          <div className="mt-[var(--portfolio-space-9)] lg:mt-[var(--portfolio-space-11)]">
            <div data-story className="mb-[var(--portfolio-space-6)] grid gap-4 sm:grid-cols-[minmax(0,0.7fr)_1.3fr] sm:items-end sm:gap-8">
              <p className="font-display text-[var(--portfolio-text-caption)] font-medium uppercase tracking-[var(--portfolio-tracking-caption)] text-[var(--portfolio-text-muted)]">Project Approach</p>
              <h3 className="font-display text-[clamp(1.75rem,3.2vw,2.75rem)] leading-[1] tracking-[-0.045em]">How the work moved forward.</h3>
            </div>
            <ol className="border-t border-[var(--portfolio-border)]">
              {approach.map((step, index) => (
                <li key={`${step.number}-${step.title}`} data-story className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-4 gap-y-2 border-b border-[var(--portfolio-border)] py-[var(--portfolio-space-5)] sm:grid-cols-[3.5rem_minmax(0,0.7fr)_1.3fr] sm:gap-x-6 sm:py-[var(--portfolio-space-6)] lg:gap-x-[var(--portfolio-space-8)]">
                  <span aria-hidden="true" className="pt-1 font-display text-[var(--portfolio-text-caption)] tracking-[var(--portfolio-tracking-caption)] text-[var(--portfolio-text-muted)]">{step.number || String(index + 1).padStart(2, "0")}</span>
                  <h4 className="font-display text-[var(--portfolio-text-body-lg)] font-medium leading-[var(--portfolio-leading-body-lg)]">{step.title}</h4>
                  <p className="col-start-2 mt-1 font-body text-[var(--portfolio-text-small)] leading-[var(--portfolio-leading-small)] text-[var(--portfolio-text-secondary)] sm:col-start-auto sm:mt-0">{step.description}</p>
                </li>
              ))}
            </ol>
          </div>
        )}
      </Container>
    </section>
  );
}
