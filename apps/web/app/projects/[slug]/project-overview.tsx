"use client";

import { useRef } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Alert02Icon, Idea01Icon, Target02Icon } from "@hugeicons/core-free-icons";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import type { CaseStudyOverview } from "./case-study.types";

gsap.registerPlugin(ScrollTrigger);

const overviewFields = [
  { key: "context", label: "Context", icon: Idea01Icon },
  { key: "challenge", label: "Challenge", icon: Alert02Icon },
  { key: "objective", label: "Objective", icon: Target02Icon },
] as const;

export function ProjectOverview({ overview }: { overview?: CaseStudyOverview }) {
  const sectionRef = useRef<HTMLElement>(null);
  const cards = overviewFields
    .map((field) => ({ ...field, text: overview?.[field.key]?.trim() }))
    .filter((field) => field.text);

  useGSAP(() => {
    const section = sectionRef.current;
    if (!section || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const items = section.querySelectorAll<HTMLElement>("[data-overview-item]");
    gsap.set(items, { opacity: 0, y: 20 });
    ScrollTrigger.batch(items, {
      start: "top 88%",
      once: true,
      onEnter: (elements) => gsap.to(elements, {
        opacity: 1,
        y: 0,
        duration: 0.6,
        stagger: 0.08,
        ease: "power3.out",
        overwrite: true,
      }),
    });
    requestAnimationFrame(() => ScrollTrigger.refresh());
  }, { scope: sectionRef });

  if (cards.length === 0) return null;

  return (
    <section ref={sectionRef} className="border-t border-[var(--portfolio-border)] bg-[var(--portfolio-background)] px-5 py-[var(--portfolio-space-9)] text-[var(--portfolio-text-primary)] sm:px-8 sm:py-[var(--portfolio-space-10)] lg:px-16 lg:py-[var(--portfolio-space-12)]">
      <div className="mx-auto max-w-[var(--portfolio-content-wide)]">
        <header className="grid gap-5 sm:gap-8 lg:grid-cols-[0.7fr_1.3fr] lg:items-end">
          <p className="inline-flex items-center gap-2 font-display text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--portfolio-text-muted)]">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[var(--portfolio-accent)]" />
            Project overview
          </p>
          <h2 className="max-w-[var(--portfolio-content-compact)] font-display text-[clamp(1.9rem,4.2vw,3.5rem)] font-semibold leading-[0.98] tracking-[var(--portfolio-tracking-display)]">
            Understanding the challenge <span className="font-normal text-[var(--portfolio-text-muted)]">before shaping the solution.</span>
          </h2>
        </header>

        <div className={`mt-[var(--portfolio-space-8)] grid gap-4 lg:mt-[var(--portfolio-space-10)] ${cards.length === 1 ? "max-w-[var(--portfolio-content-compact)]" : cards.length === 2 ? "sm:grid-cols-2 lg:max-w-[var(--portfolio-content-medium)]" : "sm:grid-cols-2 lg:grid-cols-3"}`}>
          {cards.map((card, index) => (
            <article key={card.key} data-overview-item className="portfolio-paper-card min-w-0 rounded-[var(--portfolio-card-radius)] border border-[var(--portfolio-border)] bg-[var(--portfolio-surface)] p-6 sm:p-8 lg:p-9">
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--portfolio-border)] bg-[var(--portfolio-background)]" aria-hidden="true">
                  <HugeiconsIcon icon={card.icon} size={18} strokeWidth={1.5} />
                </span>
                <span className="font-display text-[11px] font-medium text-[var(--portfolio-text-muted)]">{String(index + 1).padStart(2, "0")}</span>
              </div>
              <h3 className="mt-8 font-display text-[18px] font-semibold tracking-[-0.025em]">{card.label}</h3>
              <p className="mt-3 break-words font-body text-[14px] leading-[var(--portfolio-leading-body)] text-[var(--portfolio-text-secondary)]">{card.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
