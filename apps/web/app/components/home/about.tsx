"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger);

const journey = [
  {
    year: "2022",
    title: "Entry-Level Web Designer",
    detail: "Crystal Art Technology",
    type: "Experience",
  },
  {
    year: "2023",
    title: "Junior Web Designer",
    detail: "Eureka Design & Konsulding",
    type: "Experience",
  },
  {
    year: "2024–25",
    title: "Graphic Designer",
    detail: "AIC Cameroun",
    type: "Experience",
  },
  {
    year: "2025",
    title: "Web & Brand Designer",
    detail: "Polaris",
    type: "Experience",
  },
  {
    year: "CERT.",
    title: "UX Design Certification",
    detail: "Certified in UX",
    type: "Certification",
  },
  {
    year: "CERT.",
    title: "UI Design Certification",
    detail: "Certified in UI",
    type: "Certification",
  },
];

type AboutSettings = {
  linkedinUrl: string | null;
  behanceUrl: string | null;
  instagramUrl: string | null;
};

export function About({ settings }: { settings: AboutSettings }) {
  const sectionRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return;
      }

      const elements = gsap.utils.toArray<HTMLElement>(
        "[data-about-reveal]",
        section,
      );

      if (elements.length === 0) return;

      gsap.set(elements, { y: 18, opacity: 0 });

      const animations = elements.map((element) =>
        gsap.to(element, {
          y: 0,
          opacity: 1,
          duration: 0.7,
          ease: "power3.out",
          scrollTrigger: {
            trigger: element,
            start: "top 90%",
            once: true,
          },
        }),
      );

      requestAnimationFrame(() => ScrollTrigger.refresh());

      return () => animations.forEach((animation) => animation.kill());
    },
    { scope: sectionRef },
  );

  const socials = [
    { href: settings.linkedinUrl, label: "LinkedIn", short: "in" },
    { href: settings.behanceUrl, label: "Behance", short: "Be" },
    { href: settings.instagramUrl, label: "Instagram", short: "Ig" },
  ].filter((item): item is { href: string; label: string; short: string } => Boolean(item.href));

  return (
    <div ref={sectionRef} id="about" className="about-page">
      <section className="about-page-hero" aria-labelledby="about-title">
        <div className="about-page-container about-hero-layout">
          <div className="about-hero-copy">
            <h1 id="about-title" className="about-page-title" data-about-reveal>
              <span className="about-page-title-name">Franck Ngoka.</span>
              <span className="about-page-title-role">
                UX/UI &amp; brand designer.
              </span>
            </h1>
            <p className="about-page-intro" data-about-reveal>
              I turn complex ideas into clear, thoughtful digital experiences
              and visual identities. My work brings user needs, business goals
              and visual craft together.
            </p>
            {socials.length > 0 && (
              <div className="about-hero-socials" data-about-reveal aria-label="Social profiles">
                {socials.map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={item.label}
                  >
                    {item.short}
                  </a>
                ))}
              </div>
            )}
          </div>

          <figure className="about-profile-card" data-about-reveal>
            <div className="about-profile-image">
              <Image
                src="/images/about/photo-franck.jpg"
                alt="Portrait of Franck Ngoka"
                fill
                sizes="(min-width: 1024px) 340px, (min-width: 640px) 42vw, 78vw"
                priority
                className="object-cover object-[center_30%] grayscale"
              />
            </div>
          </figure>
        </div>
      </section>

      <section
        id="about-origin"
        className="about-page-section about-page-origin"
        aria-labelledby="about-origin-title"
      >
        <div className="about-page-container about-origin-layout">
          <div className="about-origin-copy" data-about-reveal>
            <p className="about-page-index">01 / Where I&apos;m from</p>
            <h2 id="about-origin-title">
              Douala.
              <span>Cameroon.</span>
            </h2>
            <dl className="about-origin-facts">
              <div>
                <dt>Based</dt>
                <dd>Douala, Cameroon</dd>
              </div>
            </dl>
          </div>
          <div className="about-globe-wrap" data-about-reveal>
            <div className="about-globe" role="img" aria-label="Douala, Cameroon">
              <div className="about-globe-sphere">
                <span className="about-globe-latitude about-globe-latitude-one" />
                <span className="about-globe-latitude about-globe-latitude-two" />
                <span className="about-globe-longitude about-globe-longitude-one" />
                <span className="about-globe-longitude about-globe-longitude-two" />
                <span className="about-globe-marker" />
              </div>
            </div>
            <span className="about-globe-caption">4°03&apos;N — 9°42&apos;E</span>
          </div>
        </div>
      </section>

      <section
        id="timeline"
        className="about-page-section about-page-timeline"
        aria-labelledby="about-timeline-title"
      >
        <div className="about-page-container">
          <div className="about-timeline-heading" data-about-reveal>
            <div>
              <p className="about-page-index">02 / Timeline</p>
              <h2 id="about-timeline-title">
                The road so far.
                <span>Always learning.</span>
              </h2>
            </div>
            <p>
              Experience and certifications that have shaped my approach to
              digital design.
            </p>
          </div>

          <ol className="about-journey-list">
            {journey.map((item, index) => (
              <li
                key={`${item.year}-${item.title}`}
                className="about-journey-row"
                data-about-reveal
              >
                <span className="about-journey-number">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="about-journey-year">{item.year}</span>
                <div className="about-journey-content">
                  <h3>{item.title}</h3>
                  <p>{item.detail}</p>
                </div>
                <span className="about-journey-type">{item.type}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section
        id="about-approach"
        className="about-page-section about-page-approach"
        aria-labelledby="about-approach-title"
      >
        <div className="about-page-container">
          <div className="about-approach-heading" data-about-reveal>
            <p className="about-page-index">03 / The approach</p>
            <h2 id="about-approach-title">
              From understanding.
              <span>To interface.</span>
            </h2>
          </div>
          <div className="about-discipline-grid">
            <article className="about-discipline" data-about-reveal>
              <span>01 / UX</span>
              <h3>Make it make sense.</h3>
              <p>
                Research, user flows and clear information architecture help
                turn a real need into an experience people can use with
                confidence.
              </p>
            </article>
            <article className="about-discipline" data-about-reveal>
              <span>02 / UI</span>
              <h3>Make every detail count.</h3>
              <p>
                Visual hierarchy, typography, color and interaction bring
                clarity and character to every screen.
              </p>
            </article>
          </div>
        </div>
      </section>

      <section
        className="about-page-section about-page-focus"
        aria-labelledby="about-focus-title"
      >
        <div className="about-page-container about-focus-layout">
          <div data-about-reveal>
            <p className="about-page-index">04 / Across disciplines</p>
            <h2 id="about-focus-title">
              Different mediums.
              <span>One clear purpose.</span>
            </h2>
          </div>
          <ul className="about-focus-list" data-about-reveal>
            <li>Digital products <span>01</span></li>
            <li>Web experiences <span>02</span></li>
            <li>Brand identities <span>03</span></li>
          </ul>
        </div>
      </section>

      <div className="about-page-cta">
        <div className="about-page-container about-page-cta-inner">
          <p>Have a project in mind?</p>
          <Link href="/#contact">
            Let&apos;s talk <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
