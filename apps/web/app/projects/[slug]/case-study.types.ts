/** Presentation and future persistence contract for public case studies. */
export type CaseStudyFact = { label: string; value: string };

export type CaseStudyImage = {
  url: string;
  alt?: string;
  title?: string;
  width?: number | null;
  height?: number | null;
  sortOrder?: number;
};

export type CaseStudySectionKey =
  | "HERO"
  | "MAIN_VISUAL"
  | "GALLERY"
  | "STORY"
  | "APPROACH"
  | "DECISIONS"
  | "VISUAL_SYSTEM"
  | "STRUCTURE"
  | "BUILD"
  | "FIGURES"
  | "RESULTS"
  | "NEXT_PROJECT"
  | "CTA";

export type CaseStudySectionConfig = {
  key: CaseStudySectionKey;
  visible: boolean;
  sortOrder: number;
};

export type CaseStudyOverview = {
  context?: string | null;
  story?: string | null;
  challenge?: string | null;
  objective?: string | null;
};

export type CaseStudyApproachStep = {
  number: string;
  title: string;
  description: string;
};

export type CaseStudyStoryBlock = { heading: string; body: string };

export type CaseStudyDecision = {
  number?: string;
  label?: string;
  heading: string;
  subheading?: string;
  body: string;
  quote?: { text: string; translation?: string };
  proof?: string;
  images?: CaseStudyImage[];
  image?: string;
  alt?: string;
};

export type CaseStudyVisualSystem = {
  heading: string;
  body: string;
  colors: { name: string; hex: string }[];
  fonts: {
    name: string;
    use: string;
    sample: string;
    style: "display" | "heading" | "body" | "caption";
  }[];
};

export type CaseStudyStructure = {
  heading: string;
  body: string;
  steps: { title: string; text: string }[];
};

export type CaseStudyBuild = {
  heading: string;
  body: string;
  notes: { title: string; text: string }[];
};

export type CaseStudyFigure = {
  value: string;
  unit?: string;
  label: string;
};

export type CaseStudyCTAContent = {
  eyebrow: string;
  title: string;
  titleAccent: string;
  description: string;
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel: string;
  secondaryHref: string;
};

export type NextProject = {
  slug: string;
  title: string;
  category?: string;
  year?: string;
  image?: string;
  shortDescription?: string;
};

export type CaseStudyProject = {
  slug: string;
  title: string;
  demoNotice?: string;
  description?: string;
  shortDescription?: string;
  category?: string;
  year?: string;
  client?: string;
  duration?: string;
  audience?: string;
  builtWith?: string[];
  roles: string[];
  services: string[];
  cover?: CaseStudyImage;
  liveUrl?: string;
  facts: CaseStudyFact[];
  storyMetadata: CaseStudyFact[];
  overview?: CaseStudyOverview;
  approach: CaseStudyApproachStep[];
  decisions?: CaseStudyDecision[];
  visualSystem?: CaseStudyVisualSystem;
  structure?: CaseStudyStructure;
  build?: CaseStudyBuild;
  figures?: { heading: string; items: CaseStudyFigure[] };
  cta: CaseStudyCTAContent;
  results: string[];
  gallery: CaseStudyImage[];
  sectionConfig: CaseStudySectionConfig[];
  nextProject?: NextProject;
  seoTitle?: string;
  seoDescription?: string;
  seoImage?: string;
};
