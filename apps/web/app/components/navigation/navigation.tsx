"use client";

import { useEffect, useState } from "react";

import { usePathname } from "next/navigation";
import Link from "next/link";

import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowUpRight01Icon,
  Moon01Icon,
  Sun03Icon,
  Menu01Icon,
  Cancel01Icon,
} from "@hugeicons/core-free-icons";

import { useTheme } from "../../components/theme/theme-provider";
import { LanguageSwitcher } from "../i18n/language-switcher";
import { useLocale } from "../i18n/locale-provider";

const navigationItems = [
  {
    label: "Work",
    href: "/#projects",
    sectionId: "projects",
  },
  {
    label: "Services",
    href: "/#services",
    sectionId: "services",
  },
  {
    label: "Gallery",
    href: "/#gallery",
    sectionId: "gallery",
  },
  {
    label: "About",
    href: "/about",
    sectionId: "about",
  },
  {
    label: "Process",
    href: "/#process",
    sectionId: "process",
  },
  {
    label: "Testimonials",
    href: "/#testimonials",
    sectionId: "testimonials",
  },
];

const secondaryItems = [
  {
    label: "Full gallery",
    href: "/gallery",
  },
  {
    label: "Articles",
    href: "/articles",
  },
];

const homeSectionIds = [
  "home",
  "projects",
  "services",
  "gallery",
  "process",
  "testimonials",
  "contact",
];

function useActiveSection(pathname: string) {
  const [activeSection, setActiveSection] = useState("home");

  useEffect(() => {
    if (pathname !== "/") {
      return;
    }

    let frame = 0;

    const updateActiveSection = () => {
      frame = 0;

      const offset = 160;
      let current = "home";

      for (const sectionId of homeSectionIds) {
        const element = document.getElementById(sectionId);

        if (element && element.getBoundingClientRect().top <= offset) {
          current = sectionId;
        }
      }

      setActiveSection(current);
    };

    const requestUpdate = () => {
      if (frame) {
        return;
      }

      frame = window.requestAnimationFrame(updateActiveSection);
    };

    frame = window.requestAnimationFrame(updateActiveSection);

    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);

    return () => {
      if (frame) {
        window.cancelAnimationFrame(frame);
      }

      window.removeEventListener("scroll", requestUpdate);
      window.removeEventListener("resize", requestUpdate);
    };
  }, [pathname]);

  return pathname === "/" ? activeSection : "";
}

type Theme = "light" | "dark";

const themeLabels: Record<Theme, string> = {
  light: "clair",
  dark: "sombre",
};

const themeIcons: Record<Theme, typeof Sun03Icon> = {
  light: Sun03Icon,
  dark: Moon01Icon,
};

function ThemeToggle({
  theme,
  onCycle,
  compact = false,
}: {
  theme: Theme;
  onCycle: () => void;
  compact?: boolean;
}) {
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      aria-label={`Thème ${themeLabels[theme]} — changer de thème`}
      title={`Thème ${themeLabels[theme]}`}
      onClick={onCycle}
      data-cursor="magnetic"
      className={`
        flex shrink-0 items-center justify-center rounded-full
        transition-all duration-[var(--portfolio-motion-fast)]
        focus-visible:outline-none focus-visible:ring-2
        focus-visible:ring-[var(--portfolio-accent)]
        ${
          compact
            ? "h-[36px] w-[36px]"
            : "ml-1.5 h-[36px] w-[36px]"
        }
        ${
          isDark
            ? "text-white/75 hover:bg-white/[0.07] hover:text-white"
            : "text-[var(--portfolio-text-secondary)] hover:bg-black/[0.045] hover:text-[var(--portfolio-text-primary)]"
        }
      `}
    >
      <HugeiconsIcon
        icon={themeIcons[theme]}
        size={16}
        strokeWidth={1.6}
        aria-hidden="true"
      />
    </button>
  );
}

export function Navigation() {
  const { theme, cycleTheme } = useTheme();
  const { locale } = useLocale();
  const pathname = usePathname();
  const activeSection = useActiveSection(pathname);
  const [mobileOpen, setMobileOpen] = useState(false);
  const contactLabel = locale === "fr" ? "Me contacter" : "Contact";

  const darkMode = theme === "dark";

  const closeMobileMenu = () => {
    setMobileOpen(false);
  };

  /**
   * Ferme automatiquement le menu mobile lorsque
   * l'utilisateur repasse sur desktop.
   */
  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 1024px)");

    const handleChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setMobileOpen(false);
      }
    };

    mediaQuery.addEventListener("change", handleChange);

    return () => {
      mediaQuery.removeEventListener("change", handleChange);
    };
  }, []);

  /**
   * Permet de fermer le menu avec Escape.
   */
  useEffect(() => {
    if (!mobileOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileOpen]);

  /**
   * Empêche le scroll de la page lorsque le menu mobile
   * est ouvert.
   */
useEffect(() => {
      if (!mobileOpen) {
        document.body.style.removeProperty("overflow");
        return;
      }

      document.body.style.overflow = "hidden";

      return () => {
        document.body.style.removeProperty("overflow");
      };
    }, [mobileOpen]);

    /**
     * Focus trap for mobile navigation menu.
     * When menu is open, Tab cycles within the menu only.
     */
    useEffect(() => {
      if (!mobileOpen) return;

      const menu = document.getElementById("mobile-navigation-menu");
      if (!menu) return;

      const focusableElements = menu.querySelectorAll<HTMLElement>(
        'a[href], button, [tabindex]:not([tabindex="-1"])'
      );
      const firstFocusable = focusableElements[0];
      const lastFocusable = focusableElements[focusableElements.length - 1];

      const handleTabKey = (event: KeyboardEvent) => {
        if (event.key !== "Tab") return;

        if (event.shiftKey) {
          if (document.activeElement === firstFocusable) {
            event.preventDefault();
            lastFocusable?.focus();
          }
        } else {
          if (document.activeElement === lastFocusable) {
            event.preventDefault();
            firstFocusable?.focus();
          }
        }
      };

      menu.addEventListener("keydown", handleTabKey);

      // Focus first element when menu opens
      firstFocusable?.focus();

      return () => {
        menu.removeEventListener("keydown", handleTabKey);
      };
    }, [mobileOpen]);

    return (
    <header className="fixed inset-x-0 top-0 z-50 px-4 pt-4 sm:px-6 sm:pt-5">
      <div className="mx-auto flex w-full items-center gap-2 sm:gap-3 md:w-fit md:max-w-[calc(100vw-2rem)] md:justify-center">
      {/* =====================================================
          DESKTOP NAVIGATION
          ===================================================== */}

      <nav
        aria-label="Navigation principale"
        className={`
          relative mx-0 hidden h-[52px] w-auto max-w-[calc(100vw-2rem)]
          items-center overflow-hidden rounded-full border px-3
          backdrop-blur-[22px] backdrop-saturate-[150%]
          transition-all duration-[var(--portfolio-motion-normal)]
          lg:inline-flex
          ${
            darkMode
              ? `
                border-white/[0.08]
                bg-[var(--portfolio-surface)]/80
                shadow-[0_12px_40px_rgba(0,0,0,0.22)]
              `
              : `
                border-black/[0.055]
                bg-[var(--portfolio-surface)]/80
                shadow-[0_12px_40px_rgba(0,0,0,0.055)]
              `
          }
        `}
      >
        <div className="relative z-10 flex w-full items-center justify-center">
          {/* NAVIGATION */}

          <div className="flex items-center">
            <div className="flex items-center gap-6">
              {navigationItems.map((item) => {
                const isActive =
                  item.href === "/about"
                    ? pathname === "/about"
                    : activeSection === item.sectionId;

                const isFragmentLink = item.href.startsWith("/#");
                const ariaCurrent = isActive && !isFragmentLink ? "location" : undefined;

                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    aria-current={ariaCurrent}
                    data-cursor="magnetic"
                    className={`
                      group relative flex h-8 items-center
                      font-display text-[12px] font-medium
                      tracking-[-0.01em]
                      transition-colors
                      duration-[var(--portfolio-motion-fast)]
                      focus-visible:outline-none
                      focus-visible:ring-2
                      focus-visible:ring-[var(--portfolio-accent)]
                      focus-visible:ring-offset-2
                      focus-visible:ring-offset-transparent
                      ${
                        isActive
                          ? darkMode
                            ? "text-white"
                            : "text-[var(--portfolio-text-primary)]"
                          : darkMode
                            ? "text-white/55 hover:text-white"
                            : "text-[var(--portfolio-text-secondary)] hover:text-[var(--portfolio-text-primary)]"
                      }
                    `}
                  >
                    {item.label}

                    {/* INDICATEUR DE SECTION ACTIVE */}

                    <span
                      aria-hidden="true"
                      className={`
                        absolute bottom-[3px] left-1/2
                        h-[3px] w-[3px]
                        -translate-x-1/2 rounded-full
                        transition-transform
                        duration-[var(--portfolio-motion-fast)]
                        ease-out
                        group-hover:scale-100
                        ${isActive ? "scale-100" : "scale-0"}
                        ${
                          darkMode
                            ? "bg-white"
                            : "bg-[var(--portfolio-text-primary)]"
                        }
                      `}
                    />
                  </Link>
                );
              })}
            </div>

            {/* SEPARATEUR */}

            <span
              aria-hidden="true"
              className={`
                mx-3 h-5 w-px
                ${
                  darkMode
                    ? "bg-white/10"
                    : "bg-[var(--portfolio-border)]"
                }
              `}
            />

            {/* CONTACT */}

            <Link
              href="/#contact"
              aria-current={activeSection === "contact" ? "true" : undefined}
              data-cursor="magnetic"
              className="
                group inline-flex h-[36px] w-auto min-w-max items-center justify-center gap-1.5
                whitespace-nowrap rounded-full
                bg-[var(--portfolio-dark)]
                px-[14px]
                font-display text-[12px] font-medium
                tracking-[-0.01em]
                text-[var(--portfolio-dark-text)]
                transition-all
                duration-[var(--portfolio-motion-fast)]
                hover:scale-[1.02]
                hover:shadow-[0_5px_18px_rgba(0,0,0,0.12)]
                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-[var(--portfolio-accent)]
                focus-visible:ring-offset-2
                focus-visible:ring-offset-transparent
              "
            >
              <span>{contactLabel}</span>

              <HugeiconsIcon
                icon={ArrowUpRight01Icon}
                size={15}
                strokeWidth={1.8}
                color="var(--portfolio-accent)"
                aria-hidden="true"
                className="
                  transition-transform
                  duration-[var(--portfolio-motion-fast)]
                  group-hover:-translate-y-[1px]
                  group-hover:translate-x-[1px]
                "
              />
            </Link>

            {/* THEME */}

            <ThemeToggle theme={theme} onCycle={cycleTheme} />
          </div>
        </div>
      </nav>

      <div className="language-switcher-anchor hidden md:block lg:hidden">
        <LanguageSwitcher />
      </div>

      {/* =====================================================
          MOBILE NAVIGATION
          ===================================================== */}

      <nav
        aria-label="Navigation mobile"
        className={`
          relative order-first mx-0 min-w-0 w-full max-w-[760px] flex-1
          overflow-hidden rounded-[28px] border
          backdrop-blur-[22px] backdrop-saturate-[150%]
          transition-all
          duration-[var(--portfolio-motion-normal)]
          lg:hidden
          ${
            darkMode
              ? `
                border-white/[0.08]
                bg-[var(--portfolio-surface)]/80
                shadow-[0_12px_40px_rgba(0,0,0,0.22)]
              `
              : `
                border-black/[0.055]
                bg-[var(--portfolio-surface)]/80
                shadow-[0_12px_40px_rgba(0,0,0,0.055)]
              `
          }
        `}
      >
        {/* MOBILE HEADER */}

        <div className="relative z-10 flex h-[64px] items-center px-4">
          {/* LOGO */}

          <Link
            href="/#home"
            aria-label="Go to the homepage"
            onClick={closeMobileMenu}
            data-cursor="magnetic"
            className="
              flex items-center
              transition-opacity
              duration-[var(--portfolio-motion-fast)]
              hover:opacity-70
              focus-visible:outline-none
              focus-visible:ring-2
              focus-visible:ring-[var(--portfolio-accent)]
              focus-visible:ring-offset-2
            "
          >
            <img
              src="/images/logo/logo.svg"
              alt="Gonar.ui"
              width={120}
              height={40}
              className={`
                h-auto w-[72px]
                transition-all
                duration-[var(--portfolio-motion-normal)]
                ${darkMode ? "brightness-0 invert" : ""}
              `}
            />
          </Link>

          <div className="ml-auto flex items-center gap-1">
            {/* THEME */}

            <ThemeToggle theme={theme} onCycle={cycleTheme} compact />

            {/* MENU BUTTON */}

            <button
              type="button"
              aria-label={
                mobileOpen
                  ? "Fermer le menu"
                  : "Ouvrir le menu"
              }
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation-menu"
              onClick={() =>
                setMobileOpen((current) => !current)
              }
              data-cursor="magnetic"
              className={`
                flex h-[40px] w-[40px]
                items-center justify-center
                rounded-full
                transition-all
                duration-[var(--portfolio-motion-fast)]
                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-[var(--portfolio-accent)]
                ${
                  darkMode
                    ? "text-white hover:bg-white/[0.07]"
                    : "text-[var(--portfolio-text-primary)] hover:bg-black/[0.045]"
                }
              `}
            >
              <HugeiconsIcon
                icon={
                  mobileOpen
                    ? Cancel01Icon
                    : Menu01Icon
                }
                size={20}
                strokeWidth={1.7}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>

        {/* MOBILE MENU */}

        <div
          id="mobile-navigation-menu"
          aria-hidden={!mobileOpen}
          className={`
            grid
            transition-[grid-template-rows,opacity]
            duration-[var(--portfolio-motion-normal)]
            ease-out
            ${
              mobileOpen
                ? "grid-rows-[1fr] opacity-100"
                : "grid-rows-[0fr] opacity-0"
            }
          `}
        >
          <div className="min-h-0 overflow-hidden">
            {/* SEPARATEUR */}

            <div
              className={`
                h-px w-full
                ${
                  darkMode
                    ? "bg-white/[0.08]"
                    : "bg-[var(--portfolio-border)]"
                }
              `}
            />

            {/* LINKS */}

            <div className="px-4 py-3">
              {navigationItems.map((item) => {
                const isActive =
                  item.href === "/about"
                    ? pathname === "/about"
                    : activeSection === item.sectionId;

                const isFragmentLink = item.href.startsWith("/#");
                const ariaCurrent = isActive && !isFragmentLink ? "location" : undefined;

                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={closeMobileMenu}
                    aria-current={ariaCurrent}
                    data-cursor="magnetic"
                    className={`
                      group flex h-[52px] items-center
                      font-display text-[15px] font-medium
                      transition-colors
                      duration-[var(--portfolio-motion-fast)]
                      focus-visible:outline-none
                      focus-visible:ring-2
                      focus-visible:ring-[var(--portfolio-accent)]
                      ${
                        isActive
                          ? darkMode
                            ? "text-white"
                            : "text-[var(--portfolio-text-primary)]"
                          : darkMode
                            ? "text-white/65 hover:text-white"
                            : "text-[var(--portfolio-text-secondary)] hover:text-[var(--portfolio-text-primary)]"
                      }
                    `}
                  >
                    <span>{item.label}</span>

                    {/* POINT */}

                    <span
                      aria-hidden="true"
                      className={`
                        ml-2 h-[3px] w-[3px]
                        rounded-full
                        transition-transform
                        duration-[var(--portfolio-motion-fast)]
                        group-hover:scale-100
                        ${isActive ? "scale-100" : "scale-0"}
                        ${
                          darkMode
                            ? "bg-white"
                            : "bg-[var(--portfolio-text-primary)]"
                        }
                      `}
                    />
                  </Link>
                );
              })}

              {/* PAGES SECONDAIRES */}

              <div
                className={`
                  mt-2 flex items-center gap-5 border-t pt-4
                  ${
                    darkMode
                      ? "border-white/[0.08]"
                      : "border-[var(--portfolio-border)]"
                  }
                `}
              >
                {secondaryItems.map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={closeMobileMenu}
                    data-cursor="magnetic"
                    className={`
                      font-display text-[12px] font-medium
                      transition-colors
                      duration-[var(--portfolio-motion-fast)]
                      ${
                        darkMode
                          ? "text-white/45 hover:text-white"
                          : "text-[var(--portfolio-text-muted)] hover:text-[var(--portfolio-text-primary)]"
                      }
                    `}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>

            {/* CONTACT */}

            <div
              className={`
                border-t px-4 py-4
                ${
                  darkMode
                    ? "border-white/[0.08]"
                    : "border-[var(--portfolio-border)]"
                }
              `}
            >
              <Link
                href="/#contact"
                onClick={closeMobileMenu}
                aria-current={activeSection === "contact" ? "true" : undefined}
                data-cursor="magnetic"
                className="
                  group flex h-[44px] w-full
                  items-center justify-center gap-2
                  rounded-full
                  bg-[var(--portfolio-dark)]
                  font-display text-[13px] font-medium
                  text-[var(--portfolio-dark-text)]
                  transition-all
                  duration-[var(--portfolio-motion-fast)]
                  hover:scale-[1.01]
                  focus-visible:outline-none
                  focus-visible:ring-2
                  focus-visible:ring-[var(--portfolio-accent)]
                  focus-visible:ring-offset-2
                "
              >
                <span>{contactLabel}</span>

                <HugeiconsIcon
                  icon={ArrowUpRight01Icon}
                  size={15}
                  strokeWidth={1.8}
                  color="var(--portfolio-accent)"
                  aria-hidden="true"
                  className="
                    transition-transform
                    duration-[var(--portfolio-motion-fast)]
                    group-hover:-translate-y-[1px]
                    group-hover:translate-x-[1px]
                  "
                />
              </Link>
            </div>
          </div>
        </div>
      </nav>
      <div className="language-switcher-anchor md:hidden">
        <LanguageSwitcher />
      </div>
      </div>

      {/* DESKTOP LOGO (detached, left) */}
      <div className="pointer-events-none absolute inset-x-0 top-4 hidden sm:top-5 lg:block">
        <div className="relative mx-auto w-full">
          <Link
            href="/#home"
            aria-label="Go to the homepage"
            data-cursor="magnetic"
            className="pointer-events-auto absolute left-4 top-0 flex h-[52px] items-center transition-opacity duration-[var(--portfolio-motion-fast)] hover:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--portfolio-accent)] focus-visible:ring-offset-2 sm:left-6 lg:left-8"
          >
            <img
              src="/images/logo/logo.svg"
              alt="Gonar.ui"
              width={120}
              height={40}
              className={`h-auto w-[78px] transition-all duration-[var(--portfolio-motion-normal)] ${darkMode ? "brightness-0 invert" : ""}`}
            />
          </Link>
        </div>
      </div>

      {/* DESKTOP LANGUAGE SWITCHER (detached, far right) */}
      <div className="pointer-events-none absolute inset-x-0 top-4 hidden sm:top-5 lg:block">
        <div className="relative mx-auto w-full">
          <div className="pointer-events-auto absolute right-4 top-0 flex h-[52px] items-center sm:right-6 lg:right-8">
            <LanguageSwitcher />
          </div>
        </div>
      </div>
    </header>
  );
}
