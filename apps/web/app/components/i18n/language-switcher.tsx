"use client";

import { useEffect, useRef, useState } from "react";

import { useLocale, type Locale } from "./locale-provider";

const OPTIONS: { locale: Locale; label: string; name: string }[] = [
  { locale: "en", label: "EN", name: "English" },
  { locale: "fr", label: "FR", name: "Français" },
];

export function LanguageSwitcher() {
  const { locale, setLocale } = useLocale();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative shrink-0" translate="no">
      <button
        type="button"
        aria-label={locale === "en" ? "Choose language" : "Choisir la langue"}
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((value) => !value)}
        className={`language-switcher-button ${open ? "is-open" : ""}`}
      >
        <span className="language-switcher-icon-wrap" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" className="language-switcher-icon">
            <circle cx="12" cy="12" r="8.25" />
            <path d="M3.75 12h16.5" />
            <path d="M12 3.75c2.5 2.2 4 4.95 4 8.25s-1.5 6.05-4 8.25c-2.5-2.2-4-4.95-4-8.25s1.5-6.05 4-8.25Z" />
          </svg>
        </span>
        <span className="language-switcher-label">{locale.toUpperCase()}</span>
        <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className={`language-switcher-caret ${open ? "is-open" : ""}`}>
          <path d="M4 6l4 4 4-4" />
        </svg>
      </button>

      <div
        role="menu"
        aria-label={locale === "en" ? "Language" : "Langue"}
        aria-hidden={!open}
        className={`language-switcher-menu ${open ? "is-open" : ""}`}
      >
        <p className="language-switcher-menu-label">{locale === "en" ? "Language" : "Langue"}</p>
        {OPTIONS.map((option, index) => {
          const active = locale === option.locale;
          return (
            <button
              key={option.locale}
              type="button"
              role="menuitemradio"
              aria-checked={active}
              tabIndex={open ? 0 : -1}
              onClick={() => {
                setLocale(option.locale);
                setOpen(false);
              }}
              className={`language-switcher-option ${active ? "is-active" : ""}`}
              style={{ transitionDelay: open ? `${index * 35}ms` : "0ms" }}
            >
              <span className="language-switcher-option-text">
                <span className="language-switcher-option-code">{option.label}</span>
                <span className="language-switcher-option-name">{option.name}</span>
              </span>
              <span className="language-switcher-option-check" aria-hidden="true">
                {active ? "●" : ""}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
