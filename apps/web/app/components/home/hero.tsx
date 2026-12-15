"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons";

gsap.registerPlugin(ScrollTrigger);

type HeroProps = {
  siteName: string;
  ownerName: string | null;
  siteDescription: string | null;
  isAvailableForProjects: boolean;
  location?: string | null;
};

function useLocalTime() {
  const [time, setTime] = useState<string>("");

  useEffect(() => {
    const format = () => {
      const now = new Date();
      const hours = String(now.getHours()).padStart(2, "0");
      const minutes = String(now.getMinutes()).padStart(2, "0");
      setTime(`${hours}:${minutes}`);
    };

    format();
    const interval = window.setInterval(format, 1000 * 20);
    return () => window.clearInterval(interval);
  }, []);

  return time;
}

export function Hero({
  siteName,
  ownerName,
  siteDescription,
  isAvailableForProjects,
  location,
}: HeroProps) {
  const heroRef = useRef<HTMLElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const eyebrowRef = useRef<HTMLParagraphElement>(null);
  const nameRef = useRef<HTMLHeadingElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);

  const localTime = useLocalTime();

  useGSAP(
    () => {
      const hero = heroRef.current;
      const glow = glowRef.current;
      const content = contentRef.current;
      const eyebrow = eyebrowRef.current;
      const name = nameRef.current;
      const actions = actionsRef.current;

      if (!hero || !glow || !content || !eyebrow || !name || !actions) {
        return;
      }

      const mm = gsap.matchMedia();

      mm.add(
        {
          desktop: "(min-width: 1024px)",
          reducedMotion: "(prefers-reduced-motion: reduce)",
        },
        (context) => {
          const { desktop, reducedMotion } = context.conditions as {
            desktop: boolean;
            reducedMotion: boolean;
          };

          if (reducedMotion) {
            gsap.set([eyebrow, name, actions], { clearProps: "all" });
            gsap.set(glow, { opacity: 0.2, scale: 1, xPercent: -50, yPercent: -50 });
            return;
          }

          gsap.set(glow, { opacity: 0, scale: 0.7, xPercent: -50, yPercent: -50 });
          gsap.set(eyebrow, { opacity: 0, y: 16, filter: "blur(6px)" });
          gsap.set(name, { opacity: 0, y: 24, filter: "blur(10px)" });
          gsap.set(actions, { opacity: 0, y: 18, filter: "blur(6px)" });

          const entrance = gsap.timeline({ defaults: { ease: "power3.out" } });

          entrance
            .to(glow, { opacity: 0.35, scale: 1, duration: 1.6, ease: "power2.out" }, 0)
            .to(eyebrow, { opacity: 1, y: 0, filter: "blur(0px)", clearProps: "filter", duration: 0.8 }, 0.2)
            .to(
              name,
              {
                opacity: 1,
                y: 0,
                filter: "blur(0px)",
                clearProps: "filter",
                duration: 1.1,
                ease: "power2.out",
              },
              0.35
            )
            .to(actions, { opacity: 1, y: 0, filter: "blur(0px)", clearProps: "filter", duration: 0.8 }, 0.8);

          let handleMouseMove: ((event: MouseEvent) => void) | undefined;
          let handleMouseLeave: (() => void) | undefined;

          if (desktop) {
            gsap.to(content, {
              yPercent: -2,
              ease: "none",
              scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 2.5 },
            });

            handleMouseMove = (event: MouseEvent) => {
              const rect = hero.getBoundingClientRect();
              const x = event.clientX - rect.left;
              const y = event.clientY - rect.top;
              gsap.to(glow, { x, y, opacity: 0.42, duration: 0.7, ease: "power2.out", overwrite: "auto" });
            };

            handleMouseLeave = () => {
              gsap.to(glow, { opacity: 0, duration: 0.6, ease: "power2.out", overwrite: "auto" });
            };

            hero.addEventListener("mousemove", handleMouseMove, { passive: true });
            hero.addEventListener("mouseleave", handleMouseLeave);
          }

          return () => {
            entrance.kill();
            if (handleMouseMove) hero.removeEventListener("mousemove", handleMouseMove);
            if (handleMouseLeave) hero.removeEventListener("mouseleave", handleMouseLeave);
            gsap.killTweensOf([glow, content]);
          };
        }
      );

      return () => mm.revert();
    },
    { scope: heroRef }
  );

  void siteName;
  void ownerName;
  void siteDescription;

  const displayLocation = location?.trim() || "Remote / International";

  return (
    <section
      ref={heroRef}
      id="home"
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-[var(--portfolio-background)] text-[var(--portfolio-text-primary)] transition-colors duration-[var(--portfolio-motion-normal)]"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <div
          ref={glowRef}
          className="absolute left-1/2 top-[34%] h-[min(75vw,440px)] w-[min(75vw,440px)] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-0 blur-[75px] will-change-transform"
          style={{
            background:
              "radial-gradient(circle, color-mix(in srgb, var(--portfolio-text-primary) 12%, transparent) 0%, transparent 70%)",
          }}
        />
        <div className="absolute left-[6%] top-[30%] h-[260px] w-[260px] rounded-full bg-[radial-gradient(circle,var(--portfolio-accent-soft)_0%,transparent_72%)] opacity-[0.12] blur-[70px] sm:h-[340px] sm:w-[340px]" />
      </div>

      <div
        ref={contentRef}
        className="relative z-10 mx-auto flex min-h-[100svh] w-full max-w-[1800px] flex-col justify-end px-5 pb-10 pt-24 sm:px-8 sm:pb-14 sm:pt-28 lg:px-12 lg:pb-20 lg:pt-32 xl:px-16"
      >
        <div className="w-full max-w-[980px]">
          <p
            ref={eyebrowRef}
            className="mb-5 flex flex-wrap items-center gap-x-3 gap-y-2 font-body text-[11px] tracking-[0.14em] text-[var(--portfolio-text-muted)] uppercase sm:mb-6 sm:text-xs"
          >
            <span className="inline-flex items-center gap-2.5">
              <span aria-hidden="true" className="relative flex h-2 w-2 shrink-0">
                <span
                  className="absolute inline-flex h-full w-full rounded-full bg-[var(--portfolio-accent-green)] opacity-60 motion-safe:animate-ping"
                  style={{ display: isAvailableForProjects ? undefined : "none" }}
                />
                <span
                  className="relative inline-flex h-2 w-2 rounded-full"
                  style={{
                    background: isAvailableForProjects
                      ? "var(--portfolio-accent-green)"
                      : "var(--portfolio-text-muted)",
                  }}
                />
              </span>
              <span>
                {isAvailableForProjects ? "Available for new projects" : "Currently unavailable"}
              </span>
            </span>
            <span aria-hidden="true" className="text-[var(--portfolio-border-strong)]">/</span>
            <span>{displayLocation}</span>
            {localTime ? (
              <>
                <span aria-hidden="true" className="text-[var(--portfolio-border-strong)]">/</span>
                <span className="tabular-nums" aria-label={`Local time ${localTime}`}>
                  {localTime}
                </span>
              </>
            ) : null}
          </p>

          <h1
            ref={nameRef}
            id="hero-title"
            className="hero-title-sheen max-w-[1100px] font-display text-[1.75rem] leading-[1.12] tracking-[-0.03em] text-[var(--portfolio-text-primary)] [text-wrap:balance] sm:text-[2.25rem] sm:leading-[1.1] lg:text-[3.5rem] lg:leading-[1.08]"
          >
            <span className="font-semibold">Every pixel matters.</span>
            <span className="font-normal text-[var(--portfolio-text-secondary)]">
              {" "}
              A creative developer who designs, builds and secures your website.
            </span>
          </h1>

          <div
            ref={actionsRef}
            className="hero-actions mt-7 grid w-full grid-cols-1 gap-3 sm:mt-9 sm:grid-cols-2"
          >
            <a
              href="#projects"
              data-cursor="magnetic"
              className="hero-action-button group inline-flex items-center justify-center gap-2.5 rounded-full border border-transparent bg-[var(--portfolio-text-primary)] px-6 font-body text-sm font-medium text-[var(--portfolio-background)] shadow-[var(--portfolio-shadow-xs)] transition-transform duration-[var(--portfolio-motion-fast)] hover:-translate-y-0.5 hover:scale-[1.02]"
            >
              View my work
              <HugeiconsIcon
                icon={ArrowUpRight01Icon}
                size={16}
                strokeWidth={1.8}
                color="var(--portfolio-accent)"
                aria-hidden="true"
                className="transition-transform duration-[var(--portfolio-motion-fast)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </a>

            <a
              href="#contact"
              data-cursor="magnetic"
              className="hero-action-button group inline-flex items-center justify-center gap-2.5 rounded-full border border-[var(--portfolio-border)] bg-[var(--portfolio-surface)] px-6 font-body text-sm font-medium text-[var(--portfolio-text-secondary)] [box-shadow:none] transition-[color,border-color,background-color,transform] duration-[var(--portfolio-motion-fast)] hover:-translate-y-0.5 hover:border-[var(--portfolio-border-strong)] hover:text-[var(--portfolio-text-primary)]"
            >
              Let&apos;s talk
              <HugeiconsIcon
                icon={ArrowUpRight01Icon}
                size={16}
                strokeWidth={1.8}
                color="var(--portfolio-accent)"
                aria-hidden="true"
                className="transition-transform duration-[var(--portfolio-motion-fast)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
