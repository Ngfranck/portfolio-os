import { getPublishedProjectBySlugForCaseStudy, getNextProjectForCaseStudy } from "../../../services/projects/project.service";
import { toCaseStudyProject } from "./case-study.adapter";
import type { CaseStudyProject } from "./case-study.types";
import { isNextProjectSectionVisible } from "./case-study.config";

export async function loadCaseStudy(slug: string): Promise<CaseStudyProject | null> {
  const project = await getPublishedProjectBySlugForCaseStudy(slug);

  if (!project) {
    return null;
  }

  const caseStudyProject = toCaseStudyProject(project);

  // Si la section NEXT_PROJECT est visible et qu'il n'y a pas de projet suivant (manuel invalide),
  // on utilise la sélection automatique via getNextProjectForCaseStudy
  if (isNextProjectSectionVisible(caseStudyProject) && !caseStudyProject.nextProject) {
    const nextProject = await getNextProjectForCaseStudy(slug);
    if (nextProject) {
      caseStudyProject.nextProject = nextProject;
    }
  }

  return caseStudyProject;
}