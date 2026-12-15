"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import translations from "./translations.generated.json";

export type Locale = "en" | "fr";

interface LocaleContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
}

const STORAGE_KEY = "portfolio-language";
const LocaleContext = createContext<LocaleContextValue | null>(null);
const translationOverrides: Record<string, string> = {
  "A creative": "Un univers",
  "canvas.": "créatif.",
  "Selected work": "Projets sélectionnés",
  "Featured projects": "Projets sélectionnés",
  Connect: "Réseaux",
  "Design & Craft": "Conception et réalisation",
  "Design production": "Réalisation du design",
  "Evidence and insight": "Analyse et enseignements",
  "meaningful.": "de pertinent.",
  "Review and refinement": "Révision et amélioration",
  "My journey in design.": "Mon parcours dans le design.",
  "Selected experiences and milestones that have shaped the way I work.":
    "Des expériences et des étapes clés qui ont façonné ma façon de travailler.",
  "About Franck Ngoka | Gonar.ui": "À propos de Franck Ngoka | Gonar.ui",
  "About Franck Ngoka": "À propos de Franck Ngoka",
  "About / Franck Ngoka": "À propos / Franck Ngoka",
  "UX/UI & brand designer.": "Designer UX/UI et identité de marque.",
  "I turn complex ideas into clear, thoughtful digital experiences and visual identities. My work brings user needs, business goals and visual craft together.":
    "Je transforme des idées complexes en expériences numériques et identités visuelles claires et réfléchies. Mon travail associe les besoins des utilisateurs, les objectifs métier et l’exigence visuelle.",
  "Scroll to explore": "Défiler pour découvrir",
  "01 / Where I'm from": "01 / Mes origines",
  "Douala.": "Douala.",
  "Cameroon.": "Cameroun.",
  "Based in Cameroon, I work with people and teams to shape accessible interfaces, useful digital products and clear brand experiences.":
    "Basé au Cameroun, je collabore avec des personnes et des équipes pour concevoir des interfaces accessibles, des produits numériques utiles et des expériences de marque claires.",
  Based: "Localisation",
  Focus: "Expertise",
  "UX/UI, web & brand design": "UX/UI, web et identité de marque",
  "Portrait of Franck Ngoka": "Portrait de Franck Ngoka",
  "Designer · Douala": "Designer · Douala",
  "02 / Timeline": "02 / Parcours",
  "The road so far.": "Mon parcours.",
  "Always learning.": "Toujours en apprentissage.",
  "Experience and certifications that have shaped my approach to digital design.":
    "Expériences et certifications qui ont façonné mon approche du design numérique.",
  "Entry-Level Web Designer": "Designer web junior",
  "Junior Web Designer": "Designer web junior",
  "Graphic Designer": "Designer graphique",
  "Web & Brand Designer": "Designer web et identité de marque",
  "Crystal Art Technology": "Crystal Art Technology",
  "Eureka Design & Konsulding": "Eureka Design & Konsulding",
  "AIC Cameroun": "AIC Cameroun",
  Polaris: "Polaris",
  "UX Design Certification": "Certification en UX Design",
  "Certified in UX": "Certifié en UX",
  "UI Design Certification": "Certification en UI Design",
  "Certified in UI": "Certifié en UI",
  Experience: "Expérience",
  Certification: "Certification",
  "Independent Projects": "Projets indépendants",
  Freelance: "Freelance",
  Agency: "Agence",
  "03 / The approach": "03 / Mon approche",
  "From understanding.": "Comprendre.",
  "To interface.": "Puis concevoir.",
  "Make it make sense.": "Donner du sens.",
  "Research, user flows and clear information architecture help turn a real need into an experience people can use with confidence.":
    "La recherche, les parcours utilisateurs et une architecture de l’information claire transforment un besoin réel en une expérience simple et rassurante.",
  "Make every detail count.": "Chaque détail compte.",
  "Visual hierarchy, typography, color and interaction bring clarity and character to every screen.":
    "La hiérarchie visuelle, la typographie, la couleur et les interactions apportent clarté et caractère à chaque écran.",
  "04 / Across disciplines": "04 / Mes domaines",
  "More about this step": "En savoir plus sur cette étape",
  "Show less": "Réduire",
  "Different mediums.": "Des supports variés.",
  "One clear purpose.": "Un même objectif.",
  "Digital products": "Produits numériques",
  "Web experiences": "Expériences web",
  "Brand identities": "Identités de marque",
  "Have a project in mind?": "Un projet en tête ?",
  "Let's talk": "Parlons-en",
  "Discover Franck Ngoka's background, experience and approach to UX/UI, web and brand design.":
    "Découvrez le parcours, l’expérience et l’approche de Franck Ngoka en UX/UI, web et identité de marque.",
  "A visual note from the studio archive, exploring ideas beyond the brief.":
    "Une note visuelle issue des archives du studio, pour explorer des idées au-delà du brief.",
  "Choose a gallery image": "Choisir une image de la galerie",
  "Gallery progress": "Progression de la galerie",
  "Sketches & Wireframing": "Croquis et maquettes filaires",
  "UX/UI product design concept for NEXMA's finance module, focused on making financial workflows, records, and reporting easier to navigate within an ERP platform.":
    "Concept de conception UX/UI pour le module financier de NEXMA, visant à simplifier la navigation dans les flux financiers, les dossiers et les rapports d’une plateforme ERP.",
  "From brand identity and UX/UI design to social media and print, each service connects strategy, visual craft and usability to help your brand grow with clarity.":
    "De l’identité de marque au design UX/UI, des réseaux sociaux à l’impression, chaque service associe stratégie, qualité visuelle et facilité d’utilisation pour faire grandir votre marque avec clarté.",
  "Memorable logo concepts built to express your brand and stay recognizable across touchpoints.":
    "Des concepts de logo mémorables qui expriment votre marque et la rendent reconnaissable sur tous ses supports.",
  "I design digital experiences and visual identities that turn ideas into clear, meaningful and memorable products.\nI’m Franck, a UX/UI & Brand Designer with 4 years of experience, focused on creating thoughtful interfaces, digital products and visual systems that connect business goals with real user needs.":
    "Je conçois des expériences numériques et des identités visuelles qui transforment les idées en produits clairs, pertinents et mémorables.\nJe suis Franck, designer UX/UI, web et identité de marque, avec 4 ans d’expérience. Je crée des interfaces réfléchies, des produits numériques et des systèmes visuels alignés sur les objectifs des entreprises et les besoins réels.",
};
const frenchTranslations = Object.fromEntries(
  [
    ...Object.entries(translations as Record<string, string>).filter(
      ([source, translated]) =>
        source !== translated &&
        (source.trim().length > 3 || source.trim().includes(" ")) &&
        !/[\[\]{}]|^\.|^--|data-|url\(|rgba?\(|#[\da-f]{3,8}\b/i.test(source),
    ),
    ...Object.entries(translationOverrides),
  ],
);
const englishTranslations = Object.fromEntries(
  Object.entries(frenchTranslations).map(([english, french]) => [
    french,
    english,
  ]),
);
const dynamicTranslationPatterns: Record<Locale, [RegExp, string][]> = {
  fr: [
    [/^(\d+) of (\d+): (.+)$/i, "$1 sur $2 : $3"],
    [/^Images (\d+) of (\d+): (.+)$/i, "Images $1 sur $2 : $3"],
    [/^Show image (\d+): (.+)$/i, "Afficher l’image $1 : $2"],
    [/^Bring (.+) to the center$/i, "Placer $1 au centre"],
    [/^Enlarge (.+)$/i, "Agrandir $1"],
    [/^Open (.+) in a new tab$/i, "Ouvrir $1 dans un nouvel onglet"],
    [/^Open (.+)$/i, "Ouvrir $1"],
    [/^Preview image: (.+)$/i, "Prévisualiser l’image : $1"],
    [/^Image preview: (.+)$/i, "Aperçu de l’image : $1"],
  ],
  en: [
    [/^(\d+) sur (\d+) : (.+)$/i, "$1 of $2: $3"],
    [/^Images (\d+) sur (\d+) : (.+)$/i, "Images $1 of $2: $3"],
    [/^Afficher l’image (\d+) : (.+)$/i, "Show image $1: $2"],
    [/^Placer (.+) au centre$/i, "Bring $1 to the center"],
    [/^Agrandir (.+)$/i, "Enlarge $1"],
    [/^Ouvrir (.+) dans un nouvel onglet$/i, "Open $1 in a new tab"],
    [/^Ouvrir (.+)$/i, "Open $1"],
    [/^Prévisualiser l’image : (.+)$/i, "Preview image: $1"],
    [/^Aperçu de l’image : (.+)$/i, "Image preview: $1"],
  ],
};

function getTranslation(source: string, locale: Locale) {
  const trimmed = source.trim();
  if (!trimmed) return source;

  const dynamicTranslation = translateDynamicLabel(trimmed, locale);
  const translated =
    dynamicTranslation ??
    (locale === "fr"
      ? frenchTranslations[trimmed]
      : englishTranslations[trimmed]);

  if (!translated) return source;

  const leading = source.match(/^\s*/)?.[0] ?? "";
  const trailing = source.match(/\s*$/)?.[0] ?? "";
  return `${leading}${translated}${trailing}`;
}

function translateDynamicLabel(source: string, locale: Locale) {
  for (const [pattern, replacement] of dynamicTranslationPatterns[locale]) {
    if (pattern.test(source)) {
      return source.replace(pattern, replacement);
    }
  }

  return undefined;
}

function translateAttribute(element: Element, attribute: string, locale: Locale) {
  const value = element.getAttribute(attribute);
  if (!value) return;

  const translated = getTranslation(value, locale);
  if (translated !== value) {
    element.setAttribute(attribute, translated);
  }
}

function translateNode(node: Node, locale: Locale) {
  if (node.nodeType === Node.TEXT_NODE) {
    const current = node.textContent ?? "";
    const translated = getTranslation(current, locale);
    if (translated !== current) {
      node.textContent = translated;
    }
    return;
  }

  if (!(node instanceof Element)) return;
  if (
    node.matches("script, style, noscript, textarea, code, pre") ||
    node.closest('[translate="no"]')
  ) {
    return;
  }

  const translatableAttributes = [
    "aria-label",
    "alt",
    "placeholder",
    "title",
  ];

  translatableAttributes.forEach((attribute) =>
    translateAttribute(node, attribute, locale),
  );

  const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
  let textNode = walker.nextNode();
  while (textNode) {
    const parent = textNode.parentElement;
    if (
      parent &&
      !parent.closest("script, style, noscript, textarea, code, pre")
    ) {
      translateNode(textNode, locale);
    }
    textNode = walker.nextNode();
  }

  node.querySelectorAll("*").forEach((element) => {
    translatableAttributes.forEach((attribute) =>
      translateAttribute(element, attribute, locale),
    );
  });
}

function translateMeta(locale: Locale) {
  document.querySelectorAll("meta[content]").forEach((element) => {
    translateAttribute(element, "content", locale);
  });

  const title = getTranslation(document.title, locale);
  if (title !== document.title) {
    document.title = title;
  }
}

function isTranslatableText(node: Node) {
  const parent = node.parentElement;
  return Boolean(
    parent &&
    !parent.closest(
      'script, style, noscript, textarea, code, pre, [translate="no"]',
    ),
  );
}

function translateDocument(locale: Locale) {
  translateNode(document.body, locale);
  translateMeta(locale);
}

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("en");
  const localeInitialized = useRef(false);

  const setLocale = useCallback((nextLocale: Locale) => {
    setLocaleState(nextLocale);
  }, []);

  useEffect(() => {
    queueMicrotask(() => {
      const savedLocale = localStorage.getItem(STORAGE_KEY);
      if (savedLocale === "en" || savedLocale === "fr") {
        setLocaleState(savedLocale);
      }
      localeInitialized.current = true;
    });
  }, []);

  useEffect(() => {
    if (localeInitialized.current) {
      localStorage.setItem(STORAGE_KEY, locale);
    }
  }, [locale]);

  useEffect(() => {
    document.documentElement.lang = locale;
    translateDocument(locale);

    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.type === "characterData") {
          if (isTranslatableText(mutation.target)) {
            translateNode(mutation.target, locale);
          }
          return;
        }

        if (mutation.type === "attributes") {
          if (mutation.attributeName) {
            if (
              mutation.attributeName === "content" &&
              !(mutation.target instanceof HTMLMetaElement)
            ) {
              return;
            }
            translateAttribute(
              mutation.target as Element,
              mutation.attributeName,
              locale,
            );
          }
          return;
        }

        mutation.addedNodes.forEach((node) => translateNode(node, locale));
      });
    });

    observer.observe(document.body, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: [
        "aria-label",
        "alt",
        "placeholder",
        "title",
        "content",
      ],
    });
    observer.observe(document.head, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: ["content"],
    });

    return () => observer.disconnect();
  }, [locale]);

  return (
    <LocaleContext.Provider value={{ locale, setLocale }}>
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale() {
  const context = useContext(LocaleContext);
  if (!context) {
    throw new Error("useLocale must be used inside LocaleProvider");
  }

  return context;
}
