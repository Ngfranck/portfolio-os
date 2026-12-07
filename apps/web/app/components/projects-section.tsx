"use client";

import Link from "next/link";
import { useRef, useState } from "react";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowUpRight01Icon,
  ArrowRight01Icon,
} from "@hugeicons/core-free-icons";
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
  images: string[];
  services: string[];
  featured?: boolean;
};

type ProjectsSectionProps = {
  projects: ProjectsSectionProject[];
};

export function ProjectsSection({
  projects,
}: ProjectsSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const { locale } = useLocale();
  const activeProjectRef = useRef(0);
  const [activeProjectIndex, setActiveProjectIndex] = useState(0);
  const featuredProjects = projects;
  const projectStorySlides = featuredProjects.flatMap((project, projectIndex) => {
    const images = Array.from(
      new Set([project.image, ...project.images].filter(Boolean)),
    );
    return images.map((image) => ({ projectIndex, image }));
  });
  const activeVisualRef = useRef(0);
  const [activeVisualIndex, setActiveVisualIndex] = useState(0);

  useGSAP(
    () => {
      if (!sectionRef.current) return;

      const section = sectionRef.current;

      /* =====================================================
       * REDUCED MOTION
       * ===================================================== */

      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      if (prefersReducedMotion) {
        return;
      }

      /* =====================================================
       * HEADER ELEMENTS
       * ===================================================== */

      const badge = section.querySelector("[data-projects-badge]");
      const title = section.querySelector("[data-projects-title]");
      const description = section.querySelector(
        "[data-projects-description]",
      );
      const viewAll = section.querySelector("[data-projects-view-all]");

      /* =====================================================
       * PROJECT CARDS
       * ===================================================== */

      const projectCards = section.querySelectorAll(
        "[data-project-card]",
      );
      const projectStory = section.querySelector<HTMLElement>(
        "[data-project-story]",
      );

      if (
        projectStory &&
        projectStorySlides.length > 1 &&
        window.matchMedia("(min-width: 1024px)").matches
      ) {
        ScrollTrigger.create({
          id: "portfolio-project-story",
          trigger: projectStory,
          start: "top top+=100",
          end: () =>
            `+=${window.innerHeight * (projectStorySlides.length - 1)}`,
          pin: true,
          scrub: 0.75,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (trigger) => {
            const nextVisual = Math.round(
              trigger.progress * (projectStorySlides.length - 1),
            );
            if (activeVisualRef.current !== nextVisual) {
              activeVisualRef.current = nextVisual;
              setActiveVisualIndex(nextVisual);
            }
            const nextProject =
              projectStorySlides[nextVisual]?.projectIndex ?? 0;
            if (activeProjectRef.current !== nextProject) {
              activeProjectRef.current = nextProject;
              setActiveProjectIndex(nextProject);
            }
          },
        });
      }

      /* =====================================================
       * INITIAL STATES
       * ===================================================== */

      if (badge) {
        gsap.set(badge, {
          y: 35,
          opacity: 0,
        });
      }

      if (title) {
        gsap.set(title, {
          y: 55,
          opacity: 0,
        });
      }

      if (description) {
        gsap.set(description, {
          y: 35,
          opacity: 0,
        });
      }

      if (viewAll) {
        gsap.set(viewAll, {
          y: 30,
          opacity: 0,
        });
      }

      gsap.set(projectCards, {
        y: 80,
        opacity: 0,
      });

      /* =====================================================
       * HEADER SCROLL ANIMATION
       * ===================================================== */

      const headerTimeline = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top 78%",
          end: "bottom 20%",
          toggleActions: "play none none none",
        },
      });

      headerTimeline
        .to(badge, {
          y: 0,
          opacity: 1,
          duration: 1,
          ease: "power3.out",
        })
        .to(
          title,
          {
            y: 0,
            opacity: 1,
            duration: 1.15,
            ease: "power3.out",
          },
          "-=0.72",
        )
        .to(
          description,
          {
            y: 0,
            opacity: 1,
            duration: 0.95,
            ease: "power3.out",
          },
          "-=0.72",
        )
        .to(
          viewAll,
          {
            y: 0,
            opacity: 1,
            duration: 0.85,
            ease: "power3.out",
          },
          "-=0.7",
        );

      /* =====================================================
       * PROJECT CARDS REVEAL
       * ===================================================== */

      projectCards.forEach((card, index) => {
        const image = card.querySelector("[data-project-image]");
        const content = card.querySelector("[data-project-content]");
        const number = card.querySelector("[data-project-number]");

        /* -------------------------------------------------
         * INITIAL IMAGE STATE
         * ------------------------------------------------- */

        if (image) {
          gsap.set(image, {
            scale: 1.08,
          });
        }

        /* -------------------------------------------------
         * INITIAL CONTENT STATE
         * ------------------------------------------------- */

        if (content) {
          gsap.set(content, {
            y: 30,
            opacity: 0,
          });
        }

        if (number) {
          gsap.set(number, {
            y: -15,
            opacity: 0,
          });
        }

        /* -------------------------------------------------
         * CARD TIMELINE
         * ------------------------------------------------- */

        const cardTimeline = gsap.timeline({
          scrollTrigger: {
            trigger: card,
            start: "top 88%",
            end: "bottom 15%",
            toggleActions: "play none none none",
          },
        });

        /* CARD */

        cardTimeline.to(
          card,
          {
            y: 0,
            opacity: 1,
            duration: 1.15,
            delay: index * 0.08,
            ease: "power3.out",
          },
          0,
        );

        /* IMAGE */

        if (image) {
          cardTimeline.to(
            image,
            {
              scale: 1,
              duration: 1.6,
              ease: "power3.out",
            },
            0,
          );
        }

        /* PROJECT NUMBER */

        if (number) {
          cardTimeline.to(
            number,
            {
              y: 0,
              opacity: 1,
              duration: 0.7,
              ease: "power2.out",
            },
            0.35,
          );
        }

        /* CONTENT */

        if (content) {
          cardTimeline.to(
            content,
            {
              y: 0,
              opacity: 1,
              duration: 0.9,
              ease: "power3.out",
            },
            0.25,
          );
        }
      });

      /* =====================================================
       * REFRESH SCROLLTRIGGER
       * ===================================================== */

      requestAnimationFrame(() => {
        ScrollTrigger.refresh();
      });
    },
    {
      scope: sectionRef,
    },
  );

  const activeProject = featuredProjects[activeProjectIndex];
  const activeVisual = projectStorySlides[activeVisualIndex];

  const navigateToVisual = (index: number) => {
    const trigger = ScrollTrigger.getById("portfolio-project-story");
    const slide = projectStorySlides[index];
    if (!slide) return;

    if (!trigger) {
      activeVisualRef.current = index;
      activeProjectRef.current = slide.projectIndex;
      setActiveVisualIndex(index);
      setActiveProjectIndex(slide.projectIndex);
      return;
    }

    window.scrollTo({
      top:
        trigger.start +
        ((trigger.end - trigger.start) * index) /
          (projectStorySlides.length - 1),
      behavior: "smooth",
    });
  };

  return (
    <section
      ref={sectionRef}
      id="projects"
      className="
        relative
        bg-[var(--portfolio-background)]
        px-4
        py-[var(--portfolio-space-7)]
        text-[var(--portfolio-text-primary)]
        transition-colors
        duration-[var(--portfolio-motion-normal)]
        sm:px-6
        lg:px-8
      "
    >
      <div className="mx-auto max-w-[1320px]">
      <div data-projects-stage>
      {/* =====================================================
          HEADER
      ===================================================== */}

      <div
        className="projects-scroll-header"
      >
      <div
        className="
            flex
            flex-col
            gap-8
            lg:flex-row
            lg:items-end
            lg:justify-between
          "
        >
          {/* ===================================================
              HEADER LEFT
          =================================================== */}

          <div className="max-w-[680px]">
            {/* BADGE */}

            <div
              data-projects-badge
              className="
                inline-flex
                items-center
                gap-2
                rounded-full
                border
                border-[var(--portfolio-border)]
                bg-[var(--portfolio-surface)]
                px-3
                py-2
                font-display
                text-[12px]
                font-medium
                tracking-[-0.01em]
                text-[var(--portfolio-text-primary)]
                shadow-[0_3px_12px_rgba(0,0,0,0.025)]
                transition-colors
                duration-[var(--portfolio-motion-normal)]
                will-change-transform
              "
            >
              <span
                className="
                  relative
                  flex
                  h-[7px]
                  w-[7px]
                  items-center
                  justify-center
                "
              >
                <span
                  className="
                    absolute
                    h-[7px]
                    w-[7px]
                    rounded-full
                    bg-[var(--portfolio-accent)]
                    projects-pulse
                  "
                />

                <span
                  className="
                    relative
                    h-[5px]
                    w-[5px]
                    rounded-full
                    bg-[var(--portfolio-accent)]
                  "
                />
              </span>

              <span>Selected work</span>
            </div>

            {/* TITLE */}

            <h2
              data-projects-title
              className="
                mt-6
                font-display
                text-[clamp(2.8rem,6vw,5.5rem)]
                font-semibold
                leading-[0.94]
                tracking-[var(--portfolio-tracking-display)]
                will-change-transform
              "
            >
              <span className="text-[var(--portfolio-text-primary)]">
                {locale === "en" ? "Selected" : "Projets"}
              </span>{" "}
              <span
                className="
                  font-normal
                  text-[var(--portfolio-text-muted)]
                "
              >
                {locale === "en" ? "Projects" : "sélectionnés"}
              </span>
            </h2>

            {/* DESCRIPTION */}

            <p
              data-projects-description
              className="
                mt-5
                max-w-[560px]
                font-body
                leading-[var(--portfolio-leading-body)]
                tracking-[var(--portfolio-tracking-body)]
                text-[var(--portfolio-text-secondary)]
                will-change-transform
              "
            >
              Explore selected brand identity, UI/UX, website design,
              and digital product projects. Each case study shows how
              thoughtful strategy and user-focused design turn ideas
              into clear, memorable digital experiences.
            </p>
          </div>

          {/* ===================================================
              VIEW ALL
          =================================================== */}

          <Link
            href="/#contact"
            data-projects-view-all
            data-cursor="magnetic"
            className="
              group
              inline-flex
              h-11
              shrink-0
              items-center
              gap-2
              self-start
              rounded-full
              border
              border-[var(--portfolio-border)]
              bg-[var(--portfolio-surface)]
              px-5
              font-display
              text-[13px]
              font-medium
              tracking-[-0.01em]
              text-[var(--portfolio-text-primary)]
              shadow-[0_3px_12px_rgba(0,0,0,0.025)]
              transition-all
              duration-[var(--portfolio-motion-fast)]
              hover:-translate-y-[1px]
              hover:border-[var(--portfolio-border-strong)]
              hover:bg-[var(--portfolio-surface-hover)]
              lg:self-end
              will-change-transform
            "
          >
            <span>Start a project</span>

            <HugeiconsIcon
              icon={ArrowUpRight01Icon}
              size={15}
              strokeWidth={1.7}
              className="
                text-[var(--portfolio-accent)]
                transition-transform
                duration-[var(--portfolio-motion-fast)]
                group-hover:-translate-y-[1px]
                group-hover:translate-x-[1px]
              "
            />
          </Link>
        </div>
        </div>

        {activeProject && (
          <div data-project-story className="project-scroll-showcase">
            <div className="project-scroll-copy">
              <div className="project-scroll-counter">
                <span>{String(activeProjectIndex + 1).padStart(2, "0")}</span>
                <span aria-hidden="true">/</span>
                <span>{String(featuredProjects.length).padStart(2, "0")}</span>
                <span className="project-scroll-category">
                  {activeProject.category}
                </span>
              </div>

              <div className="project-scroll-copy-content" key={activeProject.slug}>
                <h3>{activeProject.title}</h3>
                <p>{activeProject.description}</p>
                <div className="project-scroll-services">
                  {activeProject.services.map((service) => (
                    <span key={service}>{service}</span>
                  ))}
                </div>
                <Link
                  href={`/projects/${activeProject.slug}`}
                  className="project-scroll-link"
                >
                  <span>{locale === "en" ? "View case study" : "Voir l’étude de cas"}</span>
                  <HugeiconsIcon
                    icon={ArrowUpRight01Icon}
                    size={16}
                    strokeWidth={1.7}
                    aria-hidden="true"
                  />
                </Link>
              </div>

              {projectStorySlides.length > 1 && (
                <nav className="project-scroll-index" aria-label="Featured projects">
                  {projectStorySlides.map((slide, index) => (
                    <button
                      key={`${featuredProjects[slide.projectIndex].slug}-${index}`}
                      type="button"
                      aria-current={activeVisualIndex === index ? "step" : undefined}
                      aria-label={`${locale === "en" ? "Go to visual" : "Aller au visuel"} ${index + 1} ${locale === "en" ? "for" : "du projet"}: ${featuredProjects[slide.projectIndex].title}`}
                      onClick={() => navigateToVisual(index)}
                    >
                      <span>{String(index + 1).padStart(2, "0")}</span>
                      <span>
                        {featuredProjects.length === 1
                          ? `${locale === "en" ? "Visual" : "Visuel"} ${String(index + 1).padStart(2, "0")}`
                          : featuredProjects[slide.projectIndex].title}
                      </span>
                    </button>
                  ))}
                </nav>
              )}
            </div>

            <Link
              href={`/projects/${activeProject.slug}`}
              className="project-scroll-visual"
              aria-label={`${locale === "en" ? "View project" : "Voir le projet"}: ${activeProject.title}`}
            >
              <img
                key={`${activeProject.slug}-${activeVisualIndex}`}
                src={activeVisual?.image ?? activeProject.image}
                alt={`${activeProject.title} — ${activeProject.category}`}
              />
              <span className="project-scroll-visual-index">
                {String(activeProjectIndex + 1).padStart(2, "0")}
              </span>
              <span className="project-scroll-visual-arrow" aria-hidden="true">
                <HugeiconsIcon icon={ArrowUpRight01Icon} size={20} />
              </span>
            </Link>
          </div>
        )}

        {/* =====================================================
            PROJECT GRID
        ===================================================== */}

        <div
          data-projects-track
          aria-label="Featured projects"
          className={`
            mt-14
            flex
            gap-5
            snap-x
            snap-mandatory
            overflow-x-auto
            scrollbar-none
            pb-5
            ${featuredProjects.length === 1 ? "justify-center" : ""}
          `}
        >
          {featuredProjects.map((project, index) => (
            <Link
              key={project.slug}
              href={`/projects/${project.slug}`}
              data-project-card
              data-cursor="view"
              className="
                group
                block
                min-w-[88%]
                snap-start
                shrink-0
                focus:outline-none
                will-change-transform
                md:min-w-[70%]
                lg:min-w-[56%]
                lg:max-w-[780px]
              "
            >
              <article
                className="
                  portfolio-paper-card
                  relative
                  overflow-hidden
                  rounded-[28px]
                  border
                  border-[var(--portfolio-border)]
                  bg-[var(--portfolio-surface)]
                  shadow-[0_10px_40px_rgba(0,0,0,0.06)]
                  ring-1
                  ring-inset
                  ring-white/[0.08]
                  transition-all
                  duration-[var(--portfolio-motion-normal)]
                  hover:-translate-y-[3px]
                  hover:border-[var(--portfolio-border-strong)]
                  hover:shadow-[0_24px_60px_rgba(0,0,0,0.1)]
                "
              >
                {/* =================================================
                    IMAGE
                ================================================= */}

                <div
                  className="
                    relative
                    aspect-[16/10]
                    lg:aspect-[16/8]
                    overflow-hidden
                    bg-[var(--portfolio-surface-soft)]
                  "
                >
                  <img
                    data-project-image
                    src={project.image}
                    alt={`${project.title} — ${project.category}`}
                    className="
                      absolute
                      inset-0
                      h-full
                      w-full
                      object-cover
                      transition-transform
                      duration-700
                      ease-out
                      group-hover:scale-[1.035]
                      will-change-transform
                    "
                  />

                  {/* SUBTLE IMAGE OVERLAY */}

                  <div
                    aria-hidden="true"
                    className="
                      pointer-events-none
                      absolute
                      inset-0
                      bg-gradient-to-t
                      from-black/20
                      via-black/5
                      to-transparent
                      opacity-55
                    "
                  />

                  {/* SUBTLE IMAGE HIGHLIGHT */}

                  <div
                    aria-hidden="true"
                    className="
                      pointer-events-none
                      absolute
                      inset-x-0
                      top-0
                      h-24
                      bg-gradient-to-b
                      from-white/10
                      to-transparent
                    "
                  />

                  {/* PROJECT NUMBER */}

                  <div
                    data-project-number
                    className="
                      absolute
                      left-5
                      top-5
                      flex
                      h-9
                      min-w-9
                      items-center
                      justify-center
                      rounded-full
                      border
                      border-white/25
                      bg-white/10
                      px-3
                      font-display
                      text-[11px]
                      font-medium
                      text-white
                      shadow-[0_8px_24px_rgba(0,0,0,0.12)]
                      backdrop-blur-md
                      will-change-transform
                    "
                  >
                    {String(index + 1).padStart(2, "0")}
                  </div>

                  {/* VIEW PROJECT */}

                  <div
                    className="
                      absolute
                      bottom-5
                      right-5
                      flex
                      h-11
                      w-11
                      translate-y-2
                      items-center
                      justify-center
                      rounded-full
                      bg-[var(--portfolio-surface)]
                      text-[var(--portfolio-text-primary)]
                      opacity-0
                      shadow-[0_8px_25px_rgba(0,0,0,0.15)]
                      transition-all
                      duration-[var(--portfolio-motion-fast)]
                      group-hover:translate-y-0
                      group-hover:opacity-100
                    "
                  >
                    <HugeiconsIcon
                      icon={ArrowUpRight01Icon}
                      size={17}
                      strokeWidth={1.7}
                      className="text-[var(--portfolio-accent)]"
                    />
                  </div>
                </div>

                {/* =================================================
                    CONTENT
                ================================================= */}

                <div
                  data-project-content
                  className="
                    p-5
                    sm:p-6
                    will-change-transform
                  "
                >
                  {/* META */}

                  <div
                    className="
                      flex
                      items-center
                      justify-between
                      gap-4
                      font-display
                      text-[12px]
                      font-medium
                      tracking-[-0.005em]
                    "
                  >
                    <span className="text-[var(--portfolio-text-secondary)]">
                      {project.category}
                    </span>

                    <span className="text-[var(--portfolio-text-muted)]">
                      {project.year}
                    </span>
                  </div>

                  {/* TITLE */}

                  <div
                    className="
                      mt-4
                      flex
                      items-center
                      justify-between
                      gap-4
                    "
                  >
                    <h3
                      className="
                        font-display
                        text-[24px]
                        font-semibold
                        leading-[1]
                        tracking-[-0.03em]
                        text-[var(--portfolio-text-primary)]
                      "
                    >
                      {project.title}
                    </h3>

                    <HugeiconsIcon
                      icon={ArrowRight01Icon}
                      size={18}
                      strokeWidth={1.5}
                      className="
                        shrink-0
                        text-[var(--portfolio-text-muted)]
                        transition-all
                        duration-[var(--portfolio-motion-fast)]
                        group-hover:translate-x-1
                        group-hover:text-[var(--portfolio-accent)]
                      "
                    />
                  </div>

                  {/* DESCRIPTION */}

                  <p
                    className="
                      mt-3
                      max-w-[560px]
                      font-body
                      text-[14px]
                      leading-[1.6]
                      text-[var(--portfolio-text-secondary)]
                    "
                  >
                    {project.description}
                  </p>

                  {/* SERVICES */}

                  <div
                    className="
                      mt-5
                      flex
                      flex-wrap
                      gap-2
                    "
                  >
                    {project.services.map((service) => (
                      <span
                        key={service}
                        className="
                          rounded-full
                          border
                          border-[var(--portfolio-border)]
                          bg-[var(--portfolio-background)]
                          px-3
                          py-1.5
                          font-display
                          text-[11px]
                          font-medium
                          text-[var(--portfolio-text-secondary)]
                          transition-colors
                          duration-[var(--portfolio-motion-fast)]
                        "
                      >
                        {service}
                      </span>
                    ))}
                  </div>
                </div>
              </article>
            </Link>
          ))}
        </div>
      </div>
      </div>
    </section>
  );
}