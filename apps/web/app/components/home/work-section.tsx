"use client";

import { useRef, useState } from "react";
import Link from "next/link";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  ArrowUpRight01Icon,
} from "@hugeicons/core-free-icons";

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
  images: string[];
  services: string[];
  featured?: boolean;
};

export function WorkSection({ projects }: { projects: WorkProject[] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const activeProjectRef = useRef(0);
  const [activeProjectIndex, setActiveProjectIndex] = useState(0);
  const { locale } = useLocale();
  const isEnglish = locale === "en";
  const activeProject = projects[activeProjectIndex];

  useGSAP(
    () => {
      const stage = sectionRef.current?.querySelector<HTMLElement>(
        "[data-work-stage]",
      );
      const cylinder = stage?.querySelector<HTMLElement>(
        "[data-work-cylinder]",
      );

      if (!stage || !cylinder) {
        return;
      }

      const cards = Array.from(
        cylinder.querySelectorAll<HTMLElement>("[data-work-card]"),
      );
      const cylinderAngle = 40;
      const cylinderAngleRadians = (cylinderAngle * Math.PI) / 180;
      const clamp = gsap.utils.clamp;

      const updateCylinderRadius = () => {
        const cardWidth = cards[0]?.offsetWidth ?? 400;
        const radius =
          (cardWidth + 50) / (2 * Math.sin(cylinderAngleRadians / 2));
        cylinder.style.setProperty("--work-radius", `${radius}px`);
        return radius;
      };

      const renderCarousel = (progress: number) => {
        const radius = updateCylinderRadius();
        const boundedProgress = clamp(0, projects.length, progress);
        const intro = boundedProgress < 0.18;

        stage.classList.toggle("is-intro", intro);

        cards.forEach((card, index) => {
          const cardProgress = boundedProgress - index;
          const angle = (1 - cardProgress) * cylinderAngle;
          const radians = (angle * Math.PI) / 180;
          const fadeIn = clamp(0, 1, cardProgress / 0.18);
          const fadeOut = clamp(0, 1, (2.05 - cardProgress) / 0.25);
          const opacity =
            projects.length === 1
              ? 1
              : Math.min(fadeIn, fadeOut);
          const distanceFromCenter = Math.abs(angle) / cylinderAngle;
          const verticalOffset = clamp(
            -60,
            60,
            (index - (boundedProgress - 1)) * 20,
          );

          gsap.set(card, {
            autoAlpha: opacity,
            xPercent: -50,
            yPercent: -50,
            x: radius * Math.sin(radians),
            y: verticalOffset,
            z: radius * (Math.cos(radians) - 1),
            rotationX: -5,
            rotationY: angle,
            rotationZ: Math.sin(radians) * 3,
            scale: 1 - distanceFromCenter * 0.035,
            zIndex: Math.round(100 - distanceFromCenter),
          });
        });

        const nextIndex = clamp(
          0,
          projects.length - 1,
          Math.ceil(boundedProgress) - 1,
        );
        if (activeProjectRef.current !== nextIndex) {
          activeProjectRef.current = nextIndex;
          setActiveProjectIndex(nextIndex);
        }
      };

      updateCylinderRadius();
      gsap.set(cylinder, {
        rotationX: -7,
        transformOrigin: "50% 50%",
      });

      const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      if (reduceMotion || projects.length === 1) {
        stage.classList.remove("is-intro");
        cards.forEach((card, index) => {
          card.classList.toggle("is-active", index === 0);
        });
        return;
      }

      const trigger = ScrollTrigger.create({
        id: "portfolio-work-story",
        trigger: stage,
        start: "top top",
        end: () => `+=${window.innerHeight * projects.length}`,
        pin: true,
        scrub: 0.9,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          renderCarousel(self.progress * projects.length);
        },
        onRefresh: (self) => {
          renderCarousel(self.progress * projects.length);
        },
      });

      renderCarousel(trigger.progress * projects.length);

      const refresh = () => {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => ScrollTrigger.refresh());
        });
      };
      const images = Array.from(stage.querySelectorAll("img"));
      for (const image of images) {
        if (!image.complete) {
          image.addEventListener("load", refresh, { once: true });
          image.addEventListener("error", refresh, { once: true });
        }
      }
      refresh();
    },
    {
      scope: sectionRef,
      dependencies: [projects.length],
      revertOnUpdate: true,
    },
  );

  const navigateToProject = (index: number) => {
    const boundedIndex = Math.max(0, Math.min(index, projects.length - 1));
    const trigger = ScrollTrigger.getById("portfolio-work-story");

    activeProjectRef.current = boundedIndex;

    if (!trigger || projects.length < 2) {
      setActiveProjectIndex(boundedIndex);
      return;
    }

    window.scrollTo({
      top:
        trigger.start +
        ((trigger.end - trigger.start) * (boundedIndex + 1)) /
          projects.length,
      behavior: "smooth",
    });
  };

  if (!projects.length) {
    return null;
  }

  const projectLabel = isEnglish ? "Selected work" : "Projets sélectionnés";
  const caseStudyLabel = isEnglish ? "View case study" : "Voir l’étude de cas";

  return (
    <section
      ref={sectionRef}
      id="projects"
      aria-label={projectLabel}
      className="work-section text-[var(--portfolio-text-primary)]"
    >
      <div data-work-stage className="work-stage is-intro">
        <div className="work-stage-top">
          <div className="work-eyebrow">
            <span aria-hidden="true" />
            {projectLabel}
          </div>
          <div className="work-count" aria-live="polite">
            <span>{String(activeProjectIndex + 1).padStart(2, "0")}</span>
            <span aria-hidden="true">/</span>
            <span>{String(projects.length).padStart(2, "0")}</span>
          </div>
        </div>

        <h2 id="work-heading" className="work-headline">
          {isEnglish ? (
            <>
              <span>Made with intent.</span>
              <span>Built for people.</span>
            </>
          ) : (
            <>
              <span>Du sens dans l’idée.</span>
              <span>De l’impact en design.</span>
            </>
          )}
        </h2>

        {activeProject && (
          <div className="work-artwork" aria-live="polite">
            <div className="work-cylinder" data-work-cylinder>
              {projects.map((project, index) => (
                <Link
                  key={project.slug}
                  href={`/projects/${project.slug}`}
                  data-work-card
                  className={`work-cylinder-card${index === activeProjectIndex ? " is-active" : ""}`}
                  aria-label={`${isEnglish ? "View project" : "Voir le projet"}: ${project.title}`}
                >
                  {project.image ? (
                    <img
                      src={project.image}
                      alt={`${project.title} — ${project.category}`}
                    />
                  ) : (
                    <span className="work-artwork-placeholder">
                      {project.title}
                    </span>
                  )}
                  <span className="work-artwork-open" aria-hidden="true">
                    <HugeiconsIcon icon={ArrowUpRight01Icon} size={19} />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}

        {activeProject && (
          <div className="work-stage-bottom" aria-live="polite">
            <div className="work-project-details" key={activeProject.slug}>
              <p>{activeProject.title}</p>
              <span>
                {activeProject.category} · {activeProject.year}
              </span>
            </div>

            <div className="work-controls">
              <div className="work-step-controls">
                <button
                  type="button"
                  aria-label={isEnglish ? "Previous project" : "Projet précédent"}
                  onClick={() => navigateToProject(activeProjectIndex - 1)}
                  disabled={activeProjectIndex === 0}
                >
                  <HugeiconsIcon icon={ArrowLeft01Icon} size={18} />
                </button>
                <button
                  type="button"
                  aria-label={isEnglish ? "Next project" : "Projet suivant"}
                  onClick={() => navigateToProject(activeProjectIndex + 1)}
                  disabled={activeProjectIndex === projects.length - 1}
                >
                  <HugeiconsIcon icon={ArrowRight01Icon} size={18} />
                </button>
              </div>
              <Link
                href={`/projects/${activeProject.slug}`}
                className="work-case-study-link"
              >
                {caseStudyLabel}
                <HugeiconsIcon icon={ArrowUpRight01Icon} size={16} />
              </Link>
            </div>
          </div>
        )}
      </div>

      <div className="work-mobile-content">
        <div className="work-mobile-heading">
          <span className="work-eyebrow">
            <span aria-hidden="true" />
            {projectLabel}
          </span>
          <h2>
            {isEnglish ? "Work shaped with purpose." : "Des projets pensés avec intention."}
          </h2>
          <p>
            {isEnglish
              ? "A selection of identities and digital experiences, each shaped around its own people and purpose."
              : "Une sélection d’identités et d’expériences numériques, pensées pour leurs usages et leurs publics."}
          </p>
        </div>

        <div className="work-mobile-grid">
          {projects.map((project, index) => (
            <Link
              key={project.slug}
              href={`/projects/${project.slug}`}
              className="work-mobile-card"
              onFocus={() => {
                activeProjectRef.current = index;
                setActiveProjectIndex(index);
              }}
            >
              <div className="work-mobile-card-image">
                {project.image && (
                  <img src={project.image} alt="" loading="lazy" />
                )}
              </div>
              <span>{project.category} · {project.year}</span>
              <h3>{project.title}</h3>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
