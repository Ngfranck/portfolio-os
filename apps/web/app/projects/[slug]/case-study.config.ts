import type { CaseStudyProject, CaseStudySectionConfig } from "./case-study.types";

export const DEFAULT_SECTION_CONFIG: CaseStudySectionConfig[] = [
  { key: "HERO", visible: true, sortOrder: 0 },
  { key: "MAIN_VISUAL", visible: true, sortOrder: 1 },
  { key: "GALLERY", visible: true, sortOrder: 2 },
  { key: "STORY", visible: true, sortOrder: 3 },
  { key: "APPROACH", visible: true, sortOrder: 4 },
  { key: "DECISIONS", visible: true, sortOrder: 5 },
  { key: "VISUAL_SYSTEM", visible: true, sortOrder: 6 },
  { key: "STRUCTURE", visible: true, sortOrder: 7 },
  { key: "BUILD", visible: true, sortOrder: 8 },
  { key: "FIGURES", visible: true, sortOrder: 9 },
  { key: "RESULTS", visible: true, sortOrder: 10 },
  { key: "NEXT_PROJECT", visible: true, sortOrder: 11 },
  { key: "CTA", visible: true, sortOrder: 12 },
];

export function getEffectiveSectionConfig(project: CaseStudyProject): CaseStudySectionConfig[] {
  if (project.sectionConfig && project.sectionConfig.length > 0) {
    return project.sectionConfig
      .filter((s) => s.visible)
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }
  return DEFAULT_SECTION_CONFIG.filter((s) => {
    switch (s.key) {
      case "HERO":
        return true;
      case "MAIN_VISUAL":
        return Boolean(project.cover?.url?.trim());
      case "GALLERY":
        return project.gallery.length > 0;
      case "STORY":
        return Boolean(
          project.overview &&
            (project.overview.context?.trim() ||
              project.overview.story?.trim() ||
              project.overview.challenge?.trim() ||
              project.overview.objective?.trim())
        );
      case "APPROACH":
        return project.approach.length > 0;
      case "DECISIONS":
        return Boolean(project.decisions && project.decisions.length > 0);
      case "VISUAL_SYSTEM":
        return Boolean(
          project.visualSystem &&
            (project.visualSystem.body?.trim() ||
              project.visualSystem.colors.length > 0 ||
              project.visualSystem.fonts.length > 0)
        );
      case "STRUCTURE":
        return Boolean(project.structure && project.structure.steps.length > 0);
      case "BUILD":
        return Boolean(project.build && project.build.notes.length > 0);
      case "FIGURES":
        return Boolean(project.figures && project.figures.items.length > 0);
      case "RESULTS":
        return project.results.length > 0;
      case "NEXT_PROJECT":
        return false;
      case "CTA":
        return true;
    }
  });
}

export function isNextProjectSectionVisible(project: CaseStudyProject): boolean {
  const config = getEffectiveSectionConfig(project);
  return config.some((s) => s.key === "NEXT_PROJECT");
}