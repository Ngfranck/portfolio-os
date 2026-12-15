"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useLocale } from "../i18n/locale-provider";

gsap.registerPlugin(ScrollTrigger);

export type WorkProject = {
  slug: string;
  title: string;
  category: string;
  year: string;
  description: string;
  shortDescription: string;
  image: string;
  imageAlt: string;
  images: string[];
  services: string[];
  featured?: boolean;
};

export function WorkSection({ projects }: { projects: WorkProject[] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const { locale } = useLocale();
  const isEnglish = locale === "en";

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const head = section.querySelectorAll<HTMLElement>("[data-work-reveal]");
      const items = section.querySelectorAll<HTMLElement>("[data-work-item]");

      // Use gsap.from() so content remains visible if animations fail
      gsap.from(head, {
        opacity: 0,
        y: 24,
        duration: 0.8,
        stagger: 0.08,
        ease: "power3.out",
        scrollTrigger: { trigger: section, start: "top 82%", once: true },
      });

      if (items.length) {
        gsap.from(items, {
          opacity: 0,
          y: 20,
          duration: 0.7,
          stagger: 0.06,
          ease: "power3.out",
          scrollTrigger: {
            trigger: section.querySelector("[data-work-grid]"),
            start: "top 85%",
            once: true,
          },
        });
      }
    },
    { scope: sectionRef },
  );

  if (!projects.length) {
    return (
      <section
        ref={sectionRef}
        id="projects"
        aria-label={isEnglish ? "Selected work" : "Projets sélectionnés"}
        className="work-section portfolio-section"
      >
        <div className="portfolio-container">
          <div className="work-empty">
            <p className="work-empty-title">
              {isEnglish ? "No projects yet" : "Aucun projet pour l'instant"}
            </p>
            <p className="work-empty-desc">
              {isEnglish
                ? "Projects will appear here once published."
                : "Les projets apparaîtront ici une fois publiés."}
            </p>
          </div>
        </div>
      </section>
    );
  }

  const projectLabel = isEnglish ? "Selected work" : "Projets sélectionnés";

  return (
    <section
      ref={sectionRef}
      id="projects"
      aria-label={projectLabel}
      className="work-section portfolio-section"
    >
      <div className="portfolio-container work-wrap">
        <div className="work-head">
          <p className="work-eyebrow" data-work-reveal>
            <span aria-hidden="true" className="work-dot" />
            {projectLabel}
          </p>
          <div className="work-head-row">
            <h2 id="work-heading" className="work-title" data-work-reveal>
              {isEnglish ? "Selected projects" : "Projets sélectionnés"}
            </h2>
            <p className="work-count" data-work-reveal>
              ({String(projects.length).padStart(2, "0")})
            </p>
          </div>
        </div>

        <ul className="work-grid" data-work-grid aria-label={projectLabel}>
          {projects.map((project, index) => (
            <li key={project.slug} data-work-item>
              <Link
                href={`/projects/${project.slug}`}
                className="work-card group"
                data-cursor="view"
                aria-label={`${project.title} — ${isEnglish ? "case study" : "étude de cas"}`}
              >
                <span className="work-media">
                  {project.image ? (
                    <Image
                      src={project.image}
                      alt={project.imageAlt || `${project.title} project cover`}
                      fill
                      unoptimized={project.image.startsWith("/api/")}
                      sizes="(min-width: 810px) 25vw, 50vw"
                      className="work-media-img"
                    />
                  ) : (
                    <span className="work-media-empty" aria-hidden="true" />
                  )}
                  <span className="work-caption">
                    <span className="work-index" aria-hidden="true">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="work-name">{project.title}</span>
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
