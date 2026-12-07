"use client";

import { useRef } from "react";

import { HugeiconsIcon } from "@hugeicons/react";
import { useLocale } from "../i18n/locale-provider";

import {
  ArrowUpRight01Icon,
  CodeIcon,
  Idea01Icon,
  Image01Icon,
  Layout01Icon,
  MagicWand01Icon,
  Megaphone01Icon,
  PencilEdit01Icon,
  Rocket01Icon,
  SparklesIcon,
} from "@hugeicons/core-free-icons";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger);

/* ============================================================
   PUBLIC SERVICE TYPES
============================================================ */

type PublicService = {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  description: string | null;
  icon: string | null;
  featured: boolean;
  sortOrder: number;
};

type ServicesSectionProps = {
  services?: PublicService[];
};

type ServiceOffering = {
  title: string;
  description: string;
  icon: typeof Layout01Icon;
};

/* ============================================================
   SERVICE OFFERINGS
============================================================ */

/**
 * Les services affichés sur la homepage.
 *
 * Si un service du Back Office porte le même titre, sa description
 * courte vient remplacer le texte de secours.
 */
const serviceOfferings: ServiceOffering[] = [
  {
    title: "Brand Design",
    description:
      "Strategic identities that define how your brand looks, sounds and feels across every touchpoint.",
    icon: Idea01Icon,
  },
  {
    title: "Logo Design",
    description:
      "Distinctive, versatile logos built to stay recognizable from a favicon to a billboard.",
    icon: PencilEdit01Icon,
  },
  {
    title: "UX/UI Design",
    description:
      "Clear, intuitive interfaces shaped around user needs, business goals and seamless interactions.",
    icon: Layout01Icon,
  },
  {
    title: "Social Media Management",
    description:
      "Consistent content, visual direction and planning that keep your brand active and engaged.",
    icon: Megaphone01Icon,
  },
  {
    title: "Design Print",
    description:
      "Considered print materials—from posters to packaging—that extend your identity into the physical world.",
    icon: Image01Icon,
  },
];

function normalizeTitle(value: string) {
  return value.trim().toLowerCase();
}

function getDisplayedServices(
  services: PublicService[],
): ServiceOffering[] {
  const descriptions = new Map<string, string>();

  services.forEach((service) => {
    if (service.title?.trim() && service.shortDescription?.trim()) {
      descriptions.set(
        normalizeTitle(service.title),
        service.shortDescription,
      );
    }
  });

  return serviceOfferings.map((offering) => ({
    ...offering,
    description:
      descriptions.get(normalizeTitle(offering.title)) ||
      offering.description,
  }));
}

/* ============================================================
   MOVING PILLS
============================================================ */

const pillsRowOne = [
  {
    label: "Brand strategy",
    icon: Idea01Icon,
  },
  {
    label: "Visual identity",
    icon: SparklesIcon,
  },
  {
    label: "Logo systems",
    icon: PencilEdit01Icon,
  },
  {
    label: "Art direction",
    icon: MagicWand01Icon,
  },
  {
    label: "Brand guidelines",
    icon: Layout01Icon,
  },
];

const pillsRowTwo = [
  {
    label: "Wireframes",
    icon: Layout01Icon,
  },
  {
    label: "Prototypes",
    icon: Rocket01Icon,
  },
  {
    label: "Design systems",
    icon: CodeIcon,
  },
  {
    label: "Social content",
    icon: Megaphone01Icon,
  },
  {
    label: "Print & editorial",
    icon: Image01Icon,
  },
];

/* ============================================================
   PILL COMPONENT
============================================================ */

function ServicePill({
  label,
  icon,
}: {
  label: string;
  icon: typeof PencilEdit01Icon;
}) {
  return (
    <div
      className="
        mr-3
        flex
        shrink-0
        items-center
        gap-2
        whitespace-nowrap
        rounded-full
        border
        border-[var(--portfolio-border)]
        bg-[var(--portfolio-surface)]
        px-4
        py-3
        font-display
        text-[13px]
        font-medium
        tracking-[-0.01em]
        text-[var(--portfolio-text-primary)]
        shadow-[0_3px_12px_rgba(0,0,0,0.025)]
        transition-colors
        duration-[var(--portfolio-motion-normal)]
      "
    >
      <HugeiconsIcon icon={icon} size={15} strokeWidth={1.5} />
      <span>{label}</span>
    </div>
  );
}

/* ============================================================
   SERVICE REQUEST
============================================================ */

function requestService(serviceTitle: string) {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.sessionStorage.setItem(
      "portfolio-service-request",
      serviceTitle,
    );
  } catch {
    // Stockage indisponible : l'événement suffit pour la session.
  }

  window.dispatchEvent(
    new CustomEvent("portfolio:service-request", {
      detail: serviceTitle,
    }),
  );
}

/* ============================================================
   SERVICES SECTION
============================================================ */

export function ServicesSection({
  services = [],
}: ServicesSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const { locale } = useLocale();

  const displayedServices = getDisplayedServices(services);

  useGSAP(
    () => {
      if (!sectionRef.current) {
        return;
      }

      const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      if (reduceMotion) {
        return;
      }

      const ctx = gsap.context(() => {
        const badge = sectionRef.current?.querySelector(
          "[data-services-badge]",
        );

        const title = sectionRef.current?.querySelector(
          "[data-services-title]",
        );

        const description = sectionRef.current?.querySelector(
          "[data-services-description]",
        );

        const serviceCards = gsap.utils.toArray<HTMLElement>(
          "[data-service-card]",
        );

        const movingPills = sectionRef.current?.querySelector(
          "[data-services-pills]",
        );

        const marqueeRows = gsap.utils.toArray<HTMLElement>(
          "[data-services-marquee]",
        );

        /* =====================================================
           INITIAL STATES
        ===================================================== */

        if (badge) {
          gsap.set(badge, {
            opacity: 0,
            y: 20,
          });
        }

        if (title) {
          gsap.set(title, {
            opacity: 0,
            y: 38,
          });
        }

        if (description) {
          gsap.set(description, {
            opacity: 0,
            y: 24,
          });
        }

        serviceCards.forEach((card) => {
          const cardHeader = card.querySelector(
            "[data-service-header]",
          );

          const cardDescription = card.querySelector(
            "[data-service-description]",
          );

          const cardIcon = card.querySelector(
            "[data-service-icon]",
          );

          const cardRequest = card.querySelector(
            "[data-service-request]",
          );

          gsap.set(card, {
            opacity: 0,
            y: 55,
          });

          if (cardHeader) {
            gsap.set(cardHeader, {
              opacity: 0,
              y: 18,
            });
          }

          if (cardDescription) {
            gsap.set(cardDescription, {
              opacity: 0,
              y: 15,
            });
          }

          if (cardIcon) {
            gsap.set(cardIcon, {
              opacity: 0,
              scale: 0.8,
              rotate: -8,
            });
          }

          if (cardRequest) {
            gsap.set(cardRequest, {
              opacity: 0,
              y: 10,
            });
          }
        });

        if (movingPills) {
          gsap.set(movingPills, {
            opacity: 0,
            y: 30,
          });
        }

        /* =====================================================
           HEADER
        ===================================================== */

        if (badge && title && description) {
          const headerTimeline = gsap.timeline({
            scrollTrigger: {
              trigger: badge,
              start: "top 82%",
              end: "bottom 20%",
              toggleActions: "play none none none",
            },
          });

          headerTimeline
            .to(badge, {
              opacity: 1,
              y: 0,
              duration: 0.6,
              ease: "power3.out",
            })
            .to(
              title,
              {
                opacity: 1,
                y: 0,
                duration: 0.8,
                ease: "power3.out",
              },
              "-=0.35",
            )
            .to(
              description,
              {
                opacity: 1,
                y: 0,
                duration: 0.6,
                ease: "power3.out",
              },
              "-=0.4",
            );
        }

        /* =====================================================
           SERVICE CARDS
        ===================================================== */

        serviceCards.forEach((card, index) => {
          const cardHeader = card.querySelector(
            "[data-service-header]",
          );

          const cardDescription = card.querySelector(
            "[data-service-description]",
          );

          const cardIcon = card.querySelector(
            "[data-service-icon]",
          );

          const cardRequest = card.querySelector(
            "[data-service-request]",
          );

          const timeline = gsap.timeline({
            scrollTrigger: {
              trigger: card,
              start: "top 84%",
              end: "bottom 18%",
              toggleActions: "play none none none",
            },
          });

          timeline.to(card, {
            opacity: 1,
            y: 0,
            duration: 0.7,
            delay: index * 0.04,
            ease: "power3.out",
          });

          if (cardIcon) {
            timeline.to(
              cardIcon,
              {
                opacity: 1,
                scale: 1,
                rotate: 0,
                duration: 0.5,
                ease: "back.out(1.6)",
              },
              "-=0.42",
            );
          }

          if (cardHeader) {
            timeline.to(
              cardHeader,
              {
                opacity: 1,
                y: 0,
                duration: 0.5,
                ease: "power3.out",
              },
              "-=0.35",
            );
          }

          if (cardDescription) {
            timeline.to(
              cardDescription,
              {
                opacity: 1,
                y: 0,
                duration: 0.5,
                ease: "power3.out",
              },
              "-=0.32",
            );
          }

          if (cardRequest) {
            timeline.to(
              cardRequest,
              {
                opacity: 1,
                y: 0,
                duration: 0.45,
                ease: "power2.out",
              },
              "-=0.3",
            );
          }
        });

        /* =====================================================
           MOVING PILLS CONTAINER
        ===================================================== */

        if (movingPills) {
          gsap.to(movingPills, {
            opacity: 1,
            y: 0,
            duration: 0.7,
            ease: "power3.out",
            scrollTrigger: {
              trigger: movingPills,
              start: "top 88%",
              end: "bottom 25%",
              toggleActions: "play none none none",
            },
          });
        }

        /* =====================================================
           MARQUEE ROWS
        ===================================================== */

        marqueeRows.forEach((row) => {
          gsap.fromTo(
            row,
            {
              opacity: 0,
            },
            {
              opacity: 1,
              duration: 0.7,
              ease: "power2.out",
              scrollTrigger: {
                trigger: row,
                start: "top 94%",
                end: "bottom 20%",
                toggleActions: "play none none none",
              },
            },
          );
        });

        /* =====================================================
           REFRESH
        ===================================================== */

        requestAnimationFrame(() => {
          ScrollTrigger.refresh();
        });
      }, sectionRef);

      return () => ctx.revert();
    },
    {
      scope: sectionRef,
    },
  );

  return (
    <section
      ref={sectionRef}
      id="services"
      className="
        relative
        overflow-hidden
        portfolio-section
        text-[var(--portfolio-text-primary)]
        transition-colors
        duration-[var(--portfolio-motion-normal)]
      "
    >
      {/* ======================================================
          MAIN CONTAINER
      ====================================================== */}

      <div className="portfolio-container-wide">
        {/* ====================================================
            HEADER
        ==================================================== */}

        <div className="mx-auto max-w-[780px] text-center">
          {/* BADGE */}

          <div
            data-services-badge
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
                aria-hidden="true"
                className="
                  services-pulse
                  absolute
                  h-[7px]
                  w-[7px]
                  rounded-full
                  bg-[var(--portfolio-accent)]
                "
              />

              <span
                aria-hidden="true"
                className="
                  relative
                  h-[5px]
                  w-[5px]
                  rounded-full
                  bg-[var(--portfolio-accent)]
                "
              />
            </span>

            <span>Design services</span>
          </div>

          {/* TITLE */}

          <h2
            data-services-title
            className="
              mt-6
              font-display
              text-[clamp(2.7rem,6vw,5.2rem)]
              font-semibold
              leading-[0.94]
              tracking-[var(--portfolio-tracking-display)]
              text-[var(--portfolio-text-primary)]
            "
          >
            <span className="text-[var(--portfolio-text-primary)]">
              {locale === "en" ? "Design" : "Services de"}
            </span>{" "}
            <span className="font-normal text-[var(--portfolio-text-muted)]">
              {locale === "en" ? "Services" : "conception"}
            </span>
          </h2>

          {/* DESCRIPTION */}

          <p
            data-services-description
            className="
              mx-auto
              mt-5
              max-w-[560px]
              font-body
              text-[15px]
              leading-[1.6]
              tracking-[var(--portfolio-tracking-body)]
              text-[var(--portfolio-text-secondary)]
            "
          >
            From brand identity and UX/UI design to social media and print,
            each service connects strategy, visual craft and usability to
            help your brand grow with clarity.
          </p>
        </div>

        {/* ====================================================
            SERVICES GRID
        ==================================================== */}

        <div
          className="
            mt-12
            grid
            grid-cols-1
            gap-4
            md:grid-cols-2
            lg:grid-cols-3
          "
        >
          {displayedServices.map((service, index) => (
            <article
              key={service.title}
              data-service-card
              className={`
                portfolio-paper-card
                group
                relative
                flex
                h-full
                flex-col
                overflow-hidden
                rounded-[var(--portfolio-radius-lg)]
                border
                border-[var(--portfolio-border)]
                bg-[var(--portfolio-surface)]
                p-6
                shadow-[0_1px_2px_rgba(0,0,0,0.03)]
                transition-all
                duration-[var(--portfolio-motion-normal)]
                hover:-translate-y-[2px]
                hover:border-[var(--portfolio-border-strong)]
                hover:shadow-[0_18px_44px_rgba(0,0,0,0.06)]
                sm:p-7
                ${index === 0 ? "lg:col-span-2" : ""}
                ${
                  index === 4
                    ? "md:col-span-2 lg:col-span-1"
                    : ""
                }
              `}
            >
              {/* ICON */}

              <div
                data-service-icon
                className="
                  flex
                  h-11
                  w-11
                  items-center
                  justify-center
                  rounded-full
                  border
                  border-[var(--portfolio-border)]
                  bg-[var(--portfolio-background)]
                  text-[var(--portfolio-text-primary)]
                  transition-colors
                  duration-[var(--portfolio-motion-normal)]
                  group-hover:border-[var(--portfolio-border-strong)]
                "
              >
                <HugeiconsIcon
                  icon={service.icon}
                  size={19}
                  strokeWidth={1.5}
                />
              </div>

              {/* HEADER */}

              <div data-service-header className="mt-6">
                <span
                  className="
                    font-display
                    text-[11px]
                    font-medium
                    uppercase
                    tracking-[0.08em]
                    text-[var(--portfolio-text-muted)]
                  "
                >
                  {String(index + 1).padStart(2, "0")}
                </span>

                <h3
                  className="
                    mt-2
                    font-display
                    text-[21px]
                    font-semibold
                    leading-[1.1]
                    tracking-[-0.025em]
                    text-[var(--portfolio-text-primary)]
                  "
                >
                  {service.title}
                </h3>
              </div>

              {/* DESCRIPTION */}

              <p
                data-service-description
                className="
                  mt-3
                  max-w-[560px]
                  font-body
                  text-[14px]
                  leading-[1.6]
                  text-[var(--portfolio-text-secondary)]
                "
              >
                {service.description}
              </p>

              {/* REQUEST */}

              <div className="mt-auto pt-6">
                <a
                  data-service-request
                  data-cursor="magnetic"
                  href="#contact"
                  onClick={() => requestService(service.title)}
                  className="
                    group/request
                    inline-flex
                    items-center
                    gap-2
                    rounded-full
                    border
                    border-[var(--portfolio-border)]
                    bg-transparent
                    px-3.5
                    py-2
                    font-display
                    text-[13px]
                    font-medium
                    text-[var(--portfolio-text-secondary)]
                    transition-colors
                    duration-[var(--portfolio-motion-fast)]
                    hover:bg-[var(--portfolio-background)]
                    hover:text-[var(--portfolio-text-primary)]
                  "
                >
                  <span>Request this service</span>

                  <HugeiconsIcon
                    icon={ArrowUpRight01Icon}
                    size={15}
                    strokeWidth={1.7}
                    color="var(--portfolio-accent)"
                    className="
                      transition-transform
                      duration-[var(--portfolio-motion-fast)]
                      group-hover/request:-translate-y-[1px]
                      group-hover/request:translate-x-[1px]
                    "
                  />
                </a>
              </div>
            </article>
          ))}
        </div>

        {/* ====================================================
            MOVING PILLS
        ==================================================== */}

        <div
          data-services-pills
          className="
            mx-auto
            mt-12
            w-full
            max-w-[1320px]
          "
        >
          <div className="relative overflow-hidden">
            {/* FADE LEFT */}

            <div
              aria-hidden="true"
              className="
                pointer-events-none
                absolute
                inset-y-0
                left-0
                z-10
                w-16
                bg-gradient-to-r
                from-[var(--portfolio-background)]
                to-transparent
                sm:w-28
              "
            />

            {/* FADE RIGHT */}

            <div
              aria-hidden="true"
              className="
                pointer-events-none
                absolute
                inset-y-0
                right-0
                z-10
                w-16
                bg-gradient-to-l
                from-[var(--portfolio-background)]
                to-transparent
                sm:w-28
              "
            />

            {/* ROW 1 */}

            <div className="overflow-hidden">
              <div
                data-services-marquee
                className="
                  services-marquee-right
                  flex
                  w-max
                  py-2
                "
              >
                {[...pillsRowOne, ...pillsRowOne].map(
                  (item, index) => (
                    <ServicePill
                      key={`row-one-${item.label}-${index}`}
                      label={item.label}
                      icon={item.icon}
                    />
                  ),
                )}
              </div>
            </div>

            {/* ROW 2 */}

            <div className="mt-2 overflow-hidden">
              <div
                data-services-marquee
                className="
                  services-marquee-left
                  flex
                  w-max
                  py-2
                "
              >
                {[...pillsRowTwo, ...pillsRowTwo].map(
                  (item, index) => (
                    <ServicePill
                      key={`row-two-${item.label}-${index}`}
                      label={item.label}
                      icon={item.icon}
                    />
                  ),
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
