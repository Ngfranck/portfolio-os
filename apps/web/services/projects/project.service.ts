import { prisma } from "../../lib/prisma";

const projectInclude = {
  category: true,

  overview: true,

  roles: {
    orderBy: {
      sortOrder: "asc" as const,
    },
  },

  services: {
    orderBy: {
      sortOrder: "asc" as const,
    },
    include: {
      service: true,
    },
  },

  approach: {
    orderBy: {
      sortOrder: "asc" as const,
    },
  },

  results: {
    orderBy: {
      sortOrder: "asc" as const,
    },
  },

  images: {
    orderBy: {
      sortOrder: "asc" as const,
    },
  },

  skills: {
    include: {
      skill: true,
    },
  },

  coverMedia: true,
} as const;

const projectIncludeForCaseStudy = {
  ...projectInclude,
  caseStudySections: {
    orderBy: {
      sortOrder: "asc" as const,
    },
  },

  decisions: {
    orderBy: {
      sortOrder: "asc" as const,
    },
    include: {
      media: {
        orderBy: {
          sortOrder: "asc" as const,
        },
        include: {
          media: true,
        },
      },
    },
  },

  visualSystem: {
    include: {
      colors: {
        orderBy: {
          sortOrder: "asc" as const,
        },
      },
      fonts: {
        orderBy: {
          sortOrder: "asc" as const,
        },
      },
    },
  },

  pageStructure: {
    include: {
      pages: {
        orderBy: {
          sortOrder: "asc" as const,
        },
      },
    },
  },

  build: {
    include: {
      notes: {
        orderBy: {
          sortOrder: "asc" as const,
        },
      },
    },
  },

  figures: {
    include: {
      items: {
        orderBy: {
          sortOrder: "asc" as const,
        },
      },
    },
  },

  cta: true,

  manualNextProject: {
    select: {
      id: true,
      slug: true,
      title: true,
      shortDescription: true,
      coverImage: true,
      year: true,
      category: { select: { name: true } },
      coverMedia: { select: { url: true } },
      status: true,
    },
  },
} as const;

/**
 * Récupère uniquement les projets publiés.
 *
 * Utilisé par le portfolio public.
 */
export async function getPublishedProjects() {
  return prisma.project.findMany({
    where: {
      status: "PUBLISHED",
    },
    include: projectInclude,
    orderBy: [
      {
        featured: "desc",
      },
      {
        createdAt: "desc",
      },
    ],
  });
}

/**
 * Récupère un projet publié à partir de son slug.
 *
 * Utilisé pour les pages :
 * /projects/[slug]
 */
export async function getPublishedProjectBySlugForCaseStudy(slug: string) {
  return prisma.project.findFirst({
    where: {
      slug,
      status: "PUBLISHED",
    },
    include: projectIncludeForCaseStudy,
  });
}

/**
 * Récupère le projet suivant pour le Case Study.
 * Priorité :
 * 1. Projet manuel défini dans l'Admin (si valide et publié)
 * 2. Sinon, sélection automatique (featured DESC, createdAt DESC)
 */
export async function getNextProjectForCaseStudy(currentProjectSlug: string): Promise<{
  slug: string;
  title: string;
  category?: string;
  year?: string;
  image?: string;
  shortDescription?: string;
} | null> {
  // D'abord, récupérer le projet courant avec son manualNextProject
  const currentProject = await prisma.project.findFirst({
    where: { slug: currentProjectSlug, status: "PUBLISHED" },
    select: {
      id: true,
      slug: true,
      manualNextProject: {
        select: {
          id: true,
          slug: true,
          title: true,
          shortDescription: true,
          coverImage: true,
          year: true,
          category: { select: { name: true } },
          coverMedia: { select: { url: true } },
          status: true,
        },
      },
    },
  });

  if (!currentProject) return null;

  // 1. Essayer le projet manuel
  if (currentProject.manualNextProject) {
    const manual = currentProject.manualNextProject;
    if (
      manual.status === "PUBLISHED" &&
      manual.slug !== currentProjectSlug &&
      manual.slug?.trim()
    ) {
      return {
        slug: manual.slug,
        title: manual.title,
        category: manual.category?.name ?? undefined,
        year: manual.year ? String(manual.year) : undefined,
        image: manual.coverMedia?.url ?? manual.coverImage ?? undefined,
        shortDescription: manual.shortDescription ?? undefined,
      };
    }
  }

  // 2. Fallback automatique : sélectionner un autre projet publié
  const fallback = await prisma.project.findFirst({
    where: {
      status: "PUBLISHED",
      slug: { not: currentProjectSlug },
    },
    orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
    select: {
      slug: true,
      title: true,
      shortDescription: true,
      coverImage: true,
      year: true,
      category: { select: { name: true } },
      coverMedia: { select: { url: true } },
    },
  });

  if (!fallback) return null;

  return {
    slug: fallback.slug,
    title: fallback.title,
    category: fallback.category?.name ?? undefined,
    year: fallback.year ? String(fallback.year) : undefined,
    image: fallback.coverMedia?.url ?? fallback.coverImage ?? undefined,
    shortDescription: fallback.shortDescription ?? undefined,
  };
}