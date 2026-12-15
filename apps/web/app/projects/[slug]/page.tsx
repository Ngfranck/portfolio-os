import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { JsonLd } from "../../components/seo/JsonLd";
import { Footer } from "../../components/home/FooterSection";
import { ProjectHero } from "./project-hero";
import { ProjectMainVisual, ProjectGallery } from "./project-gallery";
import { ProjectStory } from "./project-story";
import { ProjectDecisions } from "./project-decisions";
import { ProjectSystem } from "./project-system";
import { ProjectStructure } from "./project-structure";
import { ProjectBuild } from "./project-build";
import { ProjectFigures } from "./project-figures";
import { ProjectCTA } from "./project-cta";
import { ProjectNext } from "./project-next";
import { caseStudyDemoFooterSettings } from "./case-study.data";
import { loadCaseStudy } from "./case-study.loader";
import type { CaseStudyProject, CaseStudySectionKey } from "./case-study.types";
import { getEffectiveSectionConfig } from "./case-study.config";

interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL}`
    : "http://localhost:3000")
).replace(/\/+$/, "");

function renderSection(key: CaseStudySectionKey, project: CaseStudyProject) {
  switch (key) {
    case "HERO":
      return <ProjectHero key="HERO" project={project} />;
    case "MAIN_VISUAL":
      return <ProjectMainVisual key="MAIN_VISUAL" image={project.cover} title={project.title} />;
    case "GALLERY":
      return <ProjectGallery key="GALLERY" images={project.gallery} title={project.title} />;
    case "STORY":
      return <ProjectStory key="STORY" overview={project.overview} metadata={project.storyMetadata} approach={[]} />;
    case "APPROACH":
      return <ProjectStory key="APPROACH" overview={undefined} metadata={[]} approach={project.approach} />;
    case "DECISIONS":
      return <ProjectDecisions key="DECISIONS" decisions={project.decisions ?? []} />;
    case "VISUAL_SYSTEM":
      return <ProjectSystem key="VISUAL_SYSTEM" system={project.visualSystem} />;
    case "STRUCTURE":
      return <ProjectStructure key="STRUCTURE" structure={project.structure} />;
    case "BUILD":
      return <ProjectBuild key="BUILD" build={project.build} />;
    case "FIGURES":
      return <ProjectFigures key="FIGURES" figures={project.figures} />;
    case "RESULTS":
      return (
        <section key="RESULTS" className="border-t border-[var(--portfolio-border)] bg-[var(--portfolio-background)] py-[var(--portfolio-space-10)] text-[var(--portfolio-text-primary)] sm:py-[var(--portfolio-space-11)] lg:py-[var(--portfolio-space-13)]">
          <div style={{ maxWidth: "var(--portfolio-content-wide)" }} className="mx-auto px-[var(--portfolio-space-4)] sm:px-[var(--portfolio-space-6)] lg:px-[var(--portfolio-space-8)]">
            <header className="mb-[var(--portfolio-space-8)] max-w-[var(--portfolio-content-compact)]">
              <p className="font-display text-[var(--portfolio-text-caption)] font-medium uppercase tracking-[var(--portfolio-tracking-caption)] text-[var(--portfolio-text-muted)]">Results</p>
              <h2 className="mt-4 font-display text-[clamp(2rem,5vw,4rem)] leading-[0.96] tracking-[-0.05em]">Measurable <span className="font-normal text-[var(--portfolio-text-muted)]">impact.</span></h2>
            </header>
            <ul className="border-t border-[var(--portfolio-border)]">
              {project.results.map((result, index) => (
                <li key={`${result}-${index}`} className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-4 gap-y-2 border-b border-[var(--portfolio-border)] py-[var(--portfolio-space-5)] sm:grid-cols-[3.5rem_minmax(0,0.7fr)_1.3fr] sm:gap-x-6 sm:py-[var(--portfolio-space-6)] lg:gap-x-[var(--portfolio-space-7)]">
                  <span aria-hidden="true" className="pt-1 font-display text-[var(--portfolio-text-caption)] tracking-[var(--portfolio-tracking-caption)] text-[var(--portfolio-text-muted)]">{String(index + 1).padStart(2, "0")}</span>
                  <p className="col-start-2 mt-1 font-body text-[var(--portfolio-text-small)] leading-[var(--portfolio-leading-small)] text-[var(--portfolio-text-secondary)] sm:col-start-auto sm:mt-0">{result}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      );
    case "NEXT_PROJECT":
      if (!project.nextProject) return null;
      return <ProjectNext key="NEXT_PROJECT" project={project.nextProject} />;
    case "CTA":
      return <ProjectCTA key="CTA" content={project.cta} />;
    default:
      return null;
  }
}

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await loadCaseStudy(slug);

  if (!project) {
    return { title: "Project not found" };
  }

  const canonical = `/projects/${project.slug}`;

  // SEO fields with fallbacks
  const seoTitle = project.seoTitle?.trim() ? project.seoTitle : project.title;
  const seoDescription = project.seoDescription?.trim()
    ? project.seoDescription
    : project.shortDescription ?? project.description ?? "Case study by Gonar.ui.";
  const seoImage = project.seoImage?.trim() ? project.seoImage : project.cover?.url;

  // Page title format: "Project Title — Category Case Study"
  const pageTitle = `${project.title} — ${project.category ?? "Digital Design"} Case Study`;

  return {
    title: seoTitle,
    description: seoDescription,
    keywords: [project.category, ...project.services, "design case study", "Gonar.ui"].filter((keyword): keyword is string => Boolean(keyword)),
    alternates: { canonical },
    openGraph: {
      type: "article",
      url: canonical,
      title: `${pageTitle} | Gonar.ui`,
      description: seoDescription,
      locale: "en_US",
      images: seoImage ? [{ url: seoImage, alt: `${project.title} case study visual` }] : undefined,
    },
    twitter: { card: "summary_large_image", title: pageTitle, description: seoDescription, images: seoImage ? [seoImage] : undefined },
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = await loadCaseStudy(slug);

  if (!project) {
    notFound();
  }

  const keywords = [project.category, ...project.services, "Gonar.ui design case study"].filter((keyword): keyword is string => Boolean(keyword));
  const sectionConfig = getEffectiveSectionConfig(project);

  return (
    <main id="main-content" className="min-h-screen overflow-x-clip bg-[var(--portfolio-background)] text-[var(--portfolio-text-primary)] transition-colors duration-[var(--portfolio-motion-normal)]">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CreativeWork",
          name: `${project.title} — Case Study`,
          description: project.shortDescription,
          url: new URL(`/projects/${project.slug}`, siteUrl).toString(),
          image: project.cover?.url ? new URL(project.cover.url, siteUrl).toString() : undefined,
          dateCreated: project.year,
          creator: { "@type": "Person", name: "Gonar.ui" },
          keywords: keywords.join(", "),
          inLanguage: "en",
        }}
      />

      {sectionConfig.map((section) => renderSection(section.key, project))}

      <Footer settings={caseStudyDemoFooterSettings} />
    </main>
  );
}