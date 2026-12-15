import type {
  CaseStudyProject,
  CaseStudyImage,
  CaseStudyDecision,
  CaseStudyVisualSystem,
  CaseStudyStructure,
  CaseStudyBuild,
  CaseStudyFigure,
  CaseStudyCTAContent,
  CaseStudyOverview,
  CaseStudyApproachStep,
  CaseStudyFact,
  CaseStudySectionConfig,
  CaseStudySectionKey,
} from "./case-study.types";
import type {
  Project,
  ProjectOverview,
  ProjectApproach,
  ProjectResult,
  ProjectImage,
  ProjectDecision,
  ProjectDecisionMedia,
  ProjectMedia,
  ProjectVisualSystem,
  ProjectVisualColor,
  ProjectVisualFont,
  ProjectPageStructure,
  ProjectStructurePage,
  ProjectBuild,
  ProjectBuildNote,
  ProjectFigures,
  ProjectFigure,
  ProjectCTA,
  Category,
  Service,
  Skill,
} from "../../generated/prisma/client";

type ProjectWithCaseStudyRelations = Project & {
  category: Category | null;
  overview: ProjectOverview | null;
  roles: Array<{ title: string; sortOrder: number }>;
  services: Array<{ service: Service; sortOrder: number }>;
  approach: ProjectApproach[];
  results: ProjectResult[];
  images: ProjectImage[];
  skills: Array<{ skill: Skill }>;
  coverMedia: ProjectMedia | null;
  caseStudySections: Array<{ key: CaseStudySectionKey; visible: boolean; sortOrder: number; mainVisualMediaId: string | null }>;
  decisions: Array<ProjectDecision & { media: Array<ProjectDecisionMedia & { media: ProjectMedia }> }>;
  visualSystem: (ProjectVisualSystem & { colors: ProjectVisualColor[]; fonts: ProjectVisualFont[] }) | null;
  pageStructure: (ProjectPageStructure & { pages: ProjectStructurePage[] }) | null;
  build: (ProjectBuild & { notes: ProjectBuildNote[] }) | null;
  figures: (ProjectFigures & { items: ProjectFigure[] }) | null;
  cta: ProjectCTA | null;
  manualNextProject: {
    id: string;
    slug: string;
    title: string;
    shortDescription: string;
    coverImage: string | null;
    year: number | null;
    category: { name: string } | null;
    coverMedia: { url: string } | null;
    status: string;
  } | null;
};

function mapFontStyle(style: "DISPLAY" | "HEADING" | "BODY" | "CAPTION"): "display" | "heading" | "body" | "caption" {
  switch (style) {
    case "DISPLAY":
      return "display";
    case "HEADING":
      return "heading";
    case "BODY":
      return "body";
    case "CAPTION":
      return "caption";
  }
}

function toCaseStudyImage(image: { url: string; alt?: string | null; title?: string | null; width?: number | null; height?: number | null; sortOrder?: number | null }): CaseStudyImage {
  return {
    url: image.url,
    alt: image.alt ?? undefined,
    title: image.title ?? undefined,
    width: image.width ?? undefined,
    height: image.height ?? undefined,
    sortOrder: image.sortOrder ?? undefined,
  };
}

function buildFacts(project: ProjectWithCaseStudyRelations): CaseStudyFact[] {
  const facts: CaseStudyFact[] = [];

  if (project.category?.name) {
    facts.push({ label: "Category", value: project.category.name });
  }
  if (project.year) {
    facts.push({ label: "Year", value: String(project.year) });
  }
  if (project.client) {
    facts.push({ label: "Client", value: project.client });
  }
  if (project.duration) {
    facts.push({ label: "Duration", value: project.duration });
  }
  if (project.audience) {
    facts.push({ label: "Audience", value: project.audience });
  }

  return facts;
}

function buildStoryMetadata(project: ProjectWithCaseStudyRelations): CaseStudyFact[] {
  const metadata: CaseStudyFact[] = [];

  if (project.year) {
    metadata.push({ label: "Year", value: String(project.year) });
  }
  if (project.category?.name) {
    metadata.push({ label: "Category", value: project.category.name });
  }

  const roles = project.roles.map((role: { title: string }) => role.title).join(", ");
  if (roles) {
    metadata.push({ label: "Roles", value: roles });
  }

  return metadata;
}

function getMainVisualImage(project: ProjectWithCaseStudyRelations): CaseStudyImage | undefined {
  const mainVisualSection = project.caseStudySections.find((s: { key: string; mainVisualMediaId: string | null }) => s.key === "MAIN_VISUAL");
  if (mainVisualSection?.mainVisualMediaId) {
    const media = project.coverMedia?.id === mainVisualSection.mainVisualMediaId
      ? project.coverMedia
      : project.decisions.flatMap((d: ProjectDecision & { media: Array<ProjectDecisionMedia & { media: ProjectMedia }> }) => d.media.map((m: ProjectDecisionMedia & { media: ProjectMedia }) => m.media)).find((m: ProjectMedia) => m.id === mainVisualSection.mainVisualMediaId);
    if (media) {
      return toCaseStudyImage(media);
    }
  }

  if (project.coverMedia) {
    return toCaseStudyImage(project.coverMedia);
  }

  if (project.coverImage) {
    return {
      url: project.coverImage,
      alt: undefined,
      title: undefined,
    };
  }

  return undefined;
}

function buildGallery(project: ProjectWithCaseStudyRelations): CaseStudyImage[] {
  const mainVisualMediaId = project.caseStudySections.find((s: { key: string; mainVisualMediaId: string | null }) => s.key === "MAIN_VISUAL")?.mainVisualMediaId;

  return project.images
    .filter((img: ProjectImage) => !(mainVisualMediaId && img.mediaId === mainVisualMediaId))
    .map(toCaseStudyImage);
}

function buildDecisions(project: ProjectWithCaseStudyRelations): CaseStudyDecision[] {
  return project.decisions.map((decision: ProjectDecision & { media: Array<ProjectDecisionMedia & { media: ProjectMedia }> }) => {
    const images = decision.media
      .sort((a: ProjectDecisionMedia & { media: ProjectMedia }, b: ProjectDecisionMedia & { media: ProjectMedia }) => a.sortOrder - b.sortOrder)
      .map((dm: ProjectDecisionMedia & { media: ProjectMedia }) => toCaseStudyImage(dm.media));

    const firstImage = images[0];

    return {
      number: decision.number ?? undefined,
      label: decision.label ?? undefined,
      heading: decision.heading,
      subheading: decision.subheading ?? undefined,
      body: decision.body,
      quote: decision.quoteText
        ? {
            text: decision.quoteText,
            translation: decision.translation ?? undefined,
          }
        : undefined,
      proof: decision.proof ?? undefined,
      images: images.length > 0 ? images : undefined,
      image: firstImage?.url,
      alt: firstImage?.alt,
    };
  });
}

function buildVisualSystem(system: ProjectWithCaseStudyRelations["visualSystem"]): CaseStudyVisualSystem | undefined {
  if (!system) return undefined;

  return {
    heading: system.heading,
    body: system.body,
    colors: system.colors.map((c: ProjectVisualColor) => ({ name: c.name, hex: c.hex })),
    fonts: system.fonts.map((f: ProjectVisualFont) => ({
      name: f.name,
      use: f.use,
      sample: f.sample,
      style: mapFontStyle(f.style),
    })),
  };
}

function buildStructure(structure: ProjectWithCaseStudyRelations["pageStructure"]): CaseStudyStructure | undefined {
  if (!structure) return undefined;

  return {
    heading: structure.heading,
    body: structure.body,
    steps: structure.pages.map((p: ProjectStructurePage) => ({ title: p.title, text: p.description })),
  };
}

function buildBuild(build: ProjectWithCaseStudyRelations["build"]): CaseStudyBuild | undefined {
  if (!build) return undefined;

  return {
    heading: build.heading,
    body: build.body,
    notes: build.notes.map((n: ProjectBuildNote) => ({ title: n.title, text: n.text })),
  };
}

function buildFigures(figures: ProjectWithCaseStudyRelations["figures"]): { heading: string; items: CaseStudyFigure[] } | undefined {
  if (!figures) return undefined;

  return {
    heading: figures.heading,
    items: figures.items.map((f: ProjectFigure) => ({
      value: f.value,
      unit: f.unit ?? undefined,
      label: f.label,
    })),
  };
}

function buildCTA(cta: ProjectWithCaseStudyRelations["cta"]): CaseStudyCTAContent | undefined {
  if (!cta) return undefined;

  return {
    eyebrow: cta.eyebrow,
    title: cta.title,
    titleAccent: cta.titleAccent,
    description: cta.description,
    primaryLabel: cta.primaryLabel,
    primaryHref: cta.primaryHref ?? "",
    secondaryLabel: cta.secondaryLabel,
    secondaryHref: cta.secondaryHref ?? "",
  };
}

function buildOverview(overview: ProjectWithCaseStudyRelations["overview"]): CaseStudyOverview | undefined {
  if (!overview) return undefined;

  return {
    context: overview.context ?? undefined,
    story: overview.story ?? undefined,
    challenge: overview.challenge ?? undefined,
    objective: overview.objective ?? undefined,
  };
}

function buildApproach(approach: ProjectWithCaseStudyRelations["approach"]): CaseStudyApproachStep[] {
  return approach.map((a: ProjectApproach) => ({
    number: a.number,
    title: a.title,
    description: a.description,
  }));
}

function buildResults(results: ProjectWithCaseStudyRelations["results"]): string[] {
  return results.map((r: ProjectResult) => r.content);
}

function buildSectionConfig(sections: ProjectWithCaseStudyRelations["caseStudySections"]): CaseStudySectionConfig[] {
  if (!sections || sections.length === 0) {
    return [];
  }
  return sections
    .filter((s) => s.visible)
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((s) => ({ key: s.key, visible: s.visible, sortOrder: s.sortOrder }));
}

function buildNextProject(manualNextProject: ProjectWithCaseStudyRelations["manualNextProject"]): CaseStudyProject["nextProject"] {
  if (!manualNextProject) return undefined;
  if (manualNextProject.status !== "PUBLISHED") return undefined;
  if (!manualNextProject.slug?.trim()) return undefined;

  return {
    slug: manualNextProject.slug,
    title: manualNextProject.title,
    category: manualNextProject.category?.name ?? undefined,
    year: manualNextProject.year ? String(manualNextProject.year) : undefined,
    image: manualNextProject.coverMedia?.url ?? manualNextProject.coverImage ?? undefined,
    shortDescription: manualNextProject.shortDescription ?? undefined,
  };
}

export function toCaseStudyProject(project: ProjectWithCaseStudyRelations): CaseStudyProject {
  const cover = getMainVisualImage(project);
  const gallery = buildGallery(project);
  const decisions = buildDecisions(project);
  const visualSystem = buildVisualSystem(project.visualSystem);
  const structure = buildStructure(project.pageStructure);
  const buildData = buildBuild(project.build);
  const figures = buildFigures(project.figures);
  const cta = buildCTA(project.cta);
  const overview = buildOverview(project.overview);
  const approach = buildApproach(project.approach);
  const results = buildResults(project.results);
  const sectionConfig = buildSectionConfig(project.caseStudySections);
  const nextProject = buildNextProject(project.manualNextProject);

  return {
    slug: project.slug,
    title: project.title,
    description: project.description ?? undefined,
    shortDescription: project.shortDescription,
    category: project.category?.name ?? undefined,
    year: project.year ? String(project.year) : undefined,
    client: project.client ?? undefined,
    duration: project.duration ?? undefined,
    audience: project.audience ?? undefined,
    roles: project.roles.map((r: { title: string }) => r.title),
    services: project.services.map((s: { service: Service }) => s.service.title),
    cover,
    liveUrl: project.liveUrl ?? undefined,
    facts: buildFacts(project),
    storyMetadata: buildStoryMetadata(project),
    overview,
    approach,
    decisions: decisions.length > 0 ? decisions : undefined,
    visualSystem,
    structure,
    build: buildData,
    figures,
    cta: cta ?? {
      eyebrow: "Have a project in mind?",
      title: "Got a project like this?",
      titleAccent: "Let's make it next.",
      description: "Have an identity or digital experience to shape? Start a conversation and share what you are working on.",
      primaryLabel: "Start a project",
      primaryHref: "/#contact",
      secondaryLabel: "Explore more projects",
      secondaryHref: "/#projects",
    },
    results,
    gallery,
    sectionConfig,
    nextProject,
    seoTitle: project.seoTitle ?? undefined,
    seoDescription: project.seoDescription ?? undefined,
    seoImage: project.seoImage ?? undefined,
  };
}