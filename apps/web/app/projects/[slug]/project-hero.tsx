"use client";

import { useRef } from "react";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useLocale } from "../../components/i18n/locale-provider";
import { Container, Heading, Text } from "@portfolio/ui";
import type { CaseStudyProject } from "./case-study.types";

export function ProjectHero({ project }: { project: CaseStudyProject }) {
  const ref = useRef<HTMLElement>(null);
  const { locale } = useLocale();
  const isFr = locale === "fr";
  useGSAP(() => {
    const s = ref.current;
    if (!s || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const items = s.querySelectorAll<HTMLElement>("[data-hero]");
    gsap.set(items, { opacity: 0, y: 24 });
    gsap.to(items, { opacity: 1, y: 0, duration: 0.75, stagger: 0.08, ease: "power3.out", delay: 0.05 });
  }, { scope: ref });

  return (
    <section ref={ref} className="relative isolate overflow-hidden bg-[var(--portfolio-background)] pb-[var(--portfolio-space-9)] pt-[var(--portfolio-space-12)] text-[var(--portfolio-text-primary)] sm:pb-[var(--portfolio-space-10)] lg:pb-[var(--portfolio-space-11)]">
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-[18%] right-0 hidden w-[42%] opacity-50 lg:block" style={{ backgroundImage: "radial-gradient(circle, color-mix(in srgb, var(--portfolio-text-muted) 28%, transparent) 1px, transparent 1.5px), radial-gradient(ellipse at 65% 45%, color-mix(in srgb, var(--portfolio-accent) 5%, transparent), transparent 68%)", backgroundSize: "18px 18px, 100% 100%", maskImage: "linear-gradient(to right, transparent, black 45%, transparent 100%)" }} />
      <Container style={{ maxWidth: "var(--portfolio-content-wide)" }} className="relative">
        {project.demoNotice && (
          <aside role="note" data-hero className="mb-[var(--portfolio-space-6)] max-w-[var(--portfolio-content-compact)] border-l-2 border-[var(--portfolio-accent)] bg-[var(--portfolio-surface)] px-4 py-3">
            <p className="font-display text-[var(--portfolio-text-caption)] font-semibold uppercase tracking-[var(--portfolio-tracking-caption)] text-[var(--portfolio-accent)]">Demonstration content</p>
            <p className="mt-1 font-body text-[var(--portfolio-text-caption)] leading-[var(--portfolio-leading-caption)] text-[var(--portfolio-text-secondary)]">{project.demoNotice}</p>
          </aside>
        )}
        <nav aria-label={isFr ? "Fil d’Ariane" : "Breadcrumb"} data-hero className="font-display text-[var(--portfolio-text-caption)] text-[var(--portfolio-text-muted)]">
          <Link href="/#projects" className="transition-colors hover:text-[var(--portfolio-text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--portfolio-accent)]">
            {isFr ? "Projets" : "Work"}
          </Link>
          {project.category && <><span aria-hidden="true" className="mx-2">/</span><span aria-current="page" className="text-[var(--portfolio-text-secondary)]">{project.category}</span></>}
        </nav>

        <div className="mt-[var(--portfolio-space-7)] grid gap-[var(--portfolio-space-8)] lg:mt-[var(--portfolio-space-10)] lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-[var(--portfolio-space-12)]">
          <div data-hero>
            <Heading level="display" className="max-w-[var(--portfolio-content-compact)] break-words text-[clamp(3rem,8vw,6rem)] leading-[0.92] tracking-[-0.055em]">
              {project.title}
            </Heading>
          </div>

          <div className="min-w-0 lg:py-[var(--portfolio-space-6)]">
            {project.description && (
              <div data-hero>
                <Text size="body-lg" className="max-w-[var(--portfolio-content-compact)] text-[var(--portfolio-text-secondary)]">
                  {project.description}
                </Text>
              </div>
            )}

            {project.facts.length > 0 && (
              <dl data-hero className="mt-[var(--portfolio-space-7)] grid grid-cols-2 gap-x-[var(--portfolio-space-6)] gap-y-[var(--portfolio-space-5)] border-t border-[var(--portfolio-border)] pt-[var(--portfolio-space-5)] sm:mt-[var(--portfolio-space-8)] sm:grid-cols-3">
                {project.facts.map((fact) => (
                  <div key={fact.label} className="min-w-0">
                    <dt className="font-display text-[var(--portfolio-text-caption)] font-medium uppercase tracking-[var(--portfolio-tracking-caption)] text-[var(--portfolio-text-muted)]">{fact.label}</dt>
                    <dd className="mt-2 break-words font-body text-[var(--portfolio-text-small)] leading-[var(--portfolio-leading-small)] text-[var(--portfolio-text-primary)]">{fact.value}</dd>
                  </div>
                ))}
              </dl>
            )}

            {project.liveUrl && (
              <a data-hero href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="group mt-[var(--portfolio-space-6)] inline-flex min-h-11 items-center gap-2 font-display text-[var(--portfolio-text-small)] font-medium text-[var(--portfolio-text-primary)] transition-colors duration-[var(--portfolio-motion-fast)] hover:text-[var(--portfolio-accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--portfolio-accent)] focus-visible:ring-offset-4">
                <span>{isFr ? "Voir le site" : "Visit the live site"}</span>
                <HugeiconsIcon icon={ArrowUpRight01Icon} size={15} strokeWidth={1.7} aria-hidden="true" className="text-[var(--portfolio-accent)] transition-transform duration-[var(--portfolio-motion-fast)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}
