export const CASE_STUDY_SECTION_KEYS = [
  "HERO",
  "MAIN_VISUAL",
  "GALLERY",
  "STORY",
  "APPROACH",
  "DECISIONS",
  "VISUAL_SYSTEM",
  "STRUCTURE",
  "BUILD",
  "FIGURES",
  "RESULTS",
  "NEXT_PROJECT",
  "CTA",
] as const;

export type CaseStudySectionKey = (typeof CASE_STUDY_SECTION_KEYS)[number];
export type CaseStudySectionSetting = { key: CaseStudySectionKey; visible: boolean; sortOrder: number };

export const CASE_STUDY_SECTION_LABELS: Record<CaseStudySectionKey, string> = {
  HERO: "Introduction du projet",
  MAIN_VISUAL: "Visuel principal",
  GALLERY: "Galerie",
  STORY: "Story",
  APPROACH: "Approche",
  DECISIONS: "Décisions de conception",
  VISUAL_SYSTEM: "Système visuel",
  STRUCTURE: "Structure des pages",
  BUILD: "Réalisation technique",
  FIGURES: "Chiffres clés",
  RESULTS: "Résultats",
  NEXT_PROJECT: "Projet suivant",
  CTA: "Appel à l’action",
};

export function getDefaultCaseStudySections(visibility: Partial<Record<CaseStudySectionKey, boolean>> = {}) {
  return CASE_STUDY_SECTION_KEYS.map((key, sortOrder) => ({
    key,
    sortOrder,
    visible: visibility[key] ?? false,
  }));
}
