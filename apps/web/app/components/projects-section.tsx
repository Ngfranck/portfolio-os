"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useLocale } from "./i18n/locale-provider";

gsap.registerPlugin(ScrollTrigger);

export type ProjectsSectionProject = {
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

type ProjectsSectionProps = {
  projects: ProjectsSectionProject[];
};

export function ProjectsSection({ projects }: ProjectsSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const { locale } = useLocale();
  const isEnglish = locale === "en";

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const head = section.querySelectorAll<HTMLElement>("[data-projects-reveal]");
      const items = section.querySelectorAll<HTMLElement>("[data-projects-item]");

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
            trigger: section.querySelector("[data-projects-grid]"),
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
        aria-label={isEnglish ? "All projects" : "Tous les projets"}
        className="projects-section portfolio-section"
      >
        <div className="portfolio-container">
          <div className="projects-empty">
            <p className="projects-empty-title">
              {isEnglish ? "No projects yet" : "Aucun projet pour l'instant"}
            </p>
            <p className="projects-empty-desc">
              {isEnglish
                ? "Projects will appear here once published."
                : "Les projets apparaîtront ici une fois publiés."}
            </p>
          </div>
        </div>
      </section>
    );
  }

  const projectLabel = isEnglish ? "All projects" : "Tous les projets";

  return (
    <section
      ref={sectionRef}
      aria-label={projectLabel}
      className="projects-section portfolio-section"
    >
      <div className="portfolio-container projects-wrap">
        <div className="projects-head">
          <p className="projects-eyebrow" data-projects-reveal>
            <span aria-hidden="true" className="projects-dot" />
            {projectLabel}
          </p>
          <div className="projects-head-row">
            <h2 className="projects-title" data-projects-reveal>
              {isEnglish ? "All projects" : "Tous les projets"}
            </h2>
            <p className="projects-count" data-projects-reveal>
              ({String(projects.length).padStart(2, "0")})
            </p>
          </div>
        </div>

        <ul className="projects-grid" data-projects-grid aria-label={projectLabel}>
          {projects.map((project, index) => (
            <li key={project.slug} data-projects-item>
              <Link
                href={`/projects/${project.slug}`}
                className="projects-card group"
                data-cursor="view"
                aria-label={`${project.title} — ${isEnglish ? "case study" : "étude de cas"}`}
              >
                <span className="projects-media">
                  {project.image ? (
                    <Image
                      src={project.image}
                      alt={project.imageAlt || `${project.title} project cover`}
                      fill
                      unoptimized={project.image.startsWith("/api/")}
                      sizes="(min-width: 810px) 25vw, 50vw"
                      className="projects-media-img"
                    />
                  ) : (
                    <span className="projects-media-empty" aria-hidden="true" />
                  )}
                  <span className="projects-caption">
                    <span className="projects-index" aria-hidden="true">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="projects-name">{project.title}</span>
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
