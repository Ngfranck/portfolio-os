"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger);

type NextProject = { slug: string; title: string; category?: string; year?: string; image?: string; shortDescription?: string };

export function ProjectNext({ project }: { project: NextProject }) {
  const ref = useRef<HTMLElement>(null);
  useGSAP(() => {
    const s = ref.current;
    if (!s || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const items = s.querySelectorAll<HTMLElement>("[data-next]");
    gsap.set(items, { opacity: 0, y: 24 });
    items.forEach((el) => gsap.to(el, { opacity: 1, y: 0, duration: 0.75, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 88%", once: true } }));
  }, { scope: ref });

  return (
      <section ref={ref} className="border-t border-[var(--portfolio-border)] bg-[var(--portfolio-background)] px-5 py-14 text-[var(--portfolio-text-primary)] sm:px-8 sm:py-16 lg:px-16 lg:py-20">
      <div className="mx-auto max-w-[1320px]">
        <div data-next className="flex items-end justify-between gap-6">
          <div>
            <p className="font-display text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--portfolio-text-muted)]">Next project</p>
            <h2 className="mt-4 font-display text-[clamp(1.8rem,4.8vw,3.3rem)] font-semibold leading-[0.94] tracking-[-0.05em]">
              More work
              <span className="block font-normal text-[var(--portfolio-text-muted)]">worth exploring.</span>
            </h2>
          </div>
        </div>

        <Link data-next data-cursor="explore" href={`/projects/${project.slug}`} className={`group mt-8 grid min-w-0 gap-6 border-t border-[var(--portfolio-border)] pt-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--portfolio-accent)] sm:mt-10 sm:pt-8 lg:mt-12 lg:items-center lg:gap-10 ${project.image ? "lg:grid-cols-[1.1fr_0.9fr]" : ""}`}>
          <div className="min-w-0 lg:pb-2">
            {(project.category || project.year) && (
              <p className="font-display text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--portfolio-text-muted)]">{[project.category, project.year].filter(Boolean).join(" / ")}</p>
            )}
            <h3 className="mt-4 font-display text-[clamp(2rem,5vw,4.2rem)] font-semibold leading-[0.92] tracking-[-0.05em] text-[var(--portfolio-text-primary)]">{project.title}</h3>
            {project.shortDescription && <p className="mt-5 max-w-[520px] font-body text-[14px] leading-[1.75] text-[var(--portfolio-text-secondary)]">{project.shortDescription}</p>}
            <span className="mt-7 inline-flex items-center gap-2 font-display text-[13px] font-medium text-[var(--portfolio-text-primary)] transition-colors group-hover:text-[var(--portfolio-accent)]">
              <span>View case study</span>
              <HugeiconsIcon icon={ArrowUpRight01Icon} size={15} strokeWidth={1.7} className="text-[var(--portfolio-accent)] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </span>
          </div>
          {project.image && (
            <div className="relative aspect-[4/3] overflow-hidden rounded-[var(--portfolio-image-radius)] border border-[var(--portfolio-border)] bg-[var(--portfolio-surface)] sm:aspect-[16/10]">
              <Image
                src={project.image}
                alt={`${project.title} cover`}
                fill
                unoptimized={project.image.startsWith("/api/")}
                loading="lazy"
                className="object-cover transition-transform duration-[var(--portfolio-motion-slow)] ease-out group-hover:scale-[1.02]"
              />
            </div>
          )}
        </Link>
      </div>
    </section>
  );
}
