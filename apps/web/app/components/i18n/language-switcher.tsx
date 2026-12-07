"use client";

import { useState } from "react";

import { useLocale, type Locale } from "./locale-provider";

const OPTIONS: { locale: Locale; label: string; name: string }[] = [
  { locale: "en", label: "EN", name: "English" },
  { locale: "fr", label: "FR", name: "Français" },
];

export function LanguageSwitcher() {
  const { locale, setLocale } = useLocale();
  const [open, setOpen] = useState(false);

  return (
    <div className="relative shrink-0" translate="no">
      <button
        type="button"
        aria-label={locale === "en" ? "Choose language" : "Choisir la langue"}
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((value) => !value)}
        onKeyDown={(event) => {
          if (event.key === "Escape") setOpen(false);
        }}
        className="language-switcher-button"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          fill="none"
          className="language-switcher-icon"
        >
          <path d="m2.5 14.5 3.2-9 3.2 9M3.8 11.1h3.8M11.2 6h6M14.2 4.5v2.2m-2.5 2c.5 2.1 2.2 4.1 4.6 5.4m.9-5.4c-.5 2.1-2.2 4.1-4.6 5.4m-.5 1.4 3.2-1.6" />
        </svg>
        {locale.toUpperCase()}
      </button>

      {open && (
        <div
          role="menu"
          aria-label={locale === "en" ? "Language" : "Langue"}
          className="language-switcher-menu"
        >
          {OPTIONS.map((option) => (
            <button
              key={option.locale}
              type="button"
              role="menuitemradio"
              aria-checked={locale === option.locale}
              onClick={() => {
                setLocale(option.locale);
                setOpen(false);
              }}
              className="language-switcher-option"
            >
              <span>{option.name}</span>
              <span aria-hidden="true">
                {locale === option.locale ? "✓" : ""}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
