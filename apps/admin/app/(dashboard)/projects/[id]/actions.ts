"use server";

import { randomUUID } from "node:crypto";
import { requireAdmin } from "@/lib/admin-auth";

import { prisma } from "@/lib/prisma";
import type { Prisma } from "../../../../../web/app/generated/prisma/client";
import { z } from "zod";
import { CASE_STUDY_SECTION_KEYS } from "./case-study-section-config";

function getImageUrl(value: unknown): string | null {
  let current = value;
  const seen = new Set<object>();

  while (current && typeof current === "object" && !seen.has(current)) {
    seen.add(current);
    current = (current as Record<string, unknown>).url;
  }

  return typeof current === "string" && current.trim()
    ? current.trim()
    : null;
}

export async function getProjectReferenceData() {
  await requireAdmin();
  const [categories, services, skills] =
    await Promise.all([
      prisma.category.findMany({
        orderBy: {
          name: "asc",
        },
        select: {
          id: true,
          name: true,
          slug: true,
        },
      }),

      prisma.service.findMany({
        orderBy: [
          {
            sortOrder: "asc",
          },
          {
            title: "asc",
          },
        ],
        select: {
          id: true,
          title: true,
          slug: true,
          shortDescription: true,
          icon: true,
        },
      }),

      prisma.skill.findMany({
        orderBy: [
          {
            sortOrder: "asc",
          },
          {
            name: "asc",
          },
        ],
        select: {
          id: true,
          name: true,
          slug: true,
          type: true,
          icon: true,
        },
      }),
    ]);

  return {
    categories,
    services,
    skills,
  };
}

const roleSchema = z.object({
  id: z.string().optional(),
  title: z
    .string()
    .trim()
    .min(1, "Le rôle est requis."),

  sortOrder: z
    .number()
    .int()
    .nonnegative(),
});

const serviceSchema = z.object({
  id: z.string().optional(),
  serviceId: z
    .string()
    .trim()
    .min(1, "Le service est requis."),

  sortOrder: z
    .number()
    .int()
    .nonnegative(),
});

const approachSchema = z.object({
  id: z.string().optional(),
  number: z
    .string()
    .trim()
    .min(1),

  title: z
    .string()
    .trim()
    .min(1),

  description: z
    .string()
    .trim()
    .min(1),

  sortOrder: z
    .number()
    .int()
    .nonnegative(),
});

const resultSchema = z.object({
  id: z.string().optional(),
  content: z
    .string()
    .trim()
    .min(1),

  sortOrder: z
    .number()
    .int()
    .nonnegative(),
});

const gallerySchema = z.object({
  id: z.string().optional(),
  url: z
    .string()
    .trim()
    .min(1),

  alt: z
    .string()
    .trim()
    .optional(),

  title: z
    .string()
    .trim()
    .optional(),

  width: z
    .number()
    .int()
    .positive()
    .nullable()
    .optional(),

  height: z
    .number()
    .int()
    .positive()
    .nullable()
    .optional(),

  sortOrder: z
    .number()
    .int()
    .nonnegative(),
});

const projectFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(
      1,
      "Le nom du projet est requis.",
    ),

  slug: z
    .string()
    .trim()
    .min(
      1,
      "Le slug est requis.",
    )
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Le slug doit contenir uniquement des minuscules, chiffres et tirets.",
    ),

  categoryId: z
    .string()
    .trim()
    .nullable()
    .optional(),

  year: z
    .string()
    .trim()
    .regex(
      /^\d{4}$/,
      "L'année doit être au format YYYY.",
    )
    .optional()
    .nullable(),

  status: z.enum([
    "DRAFT",
    "PUBLISHED",
    "ARCHIVED",
  ]),

  shortDescription: z
    .string()
    .trim()
    .min(
      1,
      "La description courte est requise.",
    ),

  description: z
    .string()
    .trim()
    .optional()
    .default(""),

  client: z
    .string()
    .trim()
    .optional()
    .default(""),

  duration: z
    .string()
    .trim()
    .optional()
    .default(""),

  audience: z.string().trim().optional().nullable(),
  seoTitle: z.string().trim().optional().nullable(),
  seoDescription: z.string().trim().optional().nullable(),
  seoImage: z.string().trim().optional().nullable(),

  liveUrl: z
    .string()
    .trim()
    .optional()
    .default(""),

  caseStudyUrl: z
    .string()
    .trim()
    .optional()
    .default(""),

  featured: z
    .boolean()
    .default(false),

  coverImage: z
    .object({
      url: z
        .string()
        .trim()
        .min(1),

      name: z
        .string()
        .trim(),
    })
    .nullable()
    .optional(),

  overview: z.object({
    context: z
      .string()
      .trim()
      .optional()
      .nullable(),

    challenge: z
      .string()
      .trim()
      .optional()
      .nullable(),

    objective: z
      .string()
      .trim()
      .optional()
      .nullable(),

    story: z.string().trim().optional().nullable(),
  }).optional(),

  roles: z
    .array(roleSchema)
    .default([]),

  services: z
    .array(serviceSchema)
    .default([]),

  approach: z
    .array(approachSchema)
    .default([]),

  results: z
    .array(resultSchema)
    .default([]),

  selectedSkills: z
    .array(
      z
        .string()
        .trim()
        .min(1),
    )
    .default([]),

  gallery: z
    .array(gallerySchema)
    .default([]),
});

export type CreateProjectInput = z.input<
  typeof projectFormSchema
>;

export type UpdateProjectInput =
  CreateProjectInput;

const caseStudySectionSchema = z.object({
  key: z.enum(CASE_STUDY_SECTION_KEYS),
  visible: z.boolean(),
});

const sectionConfigurationSchema = z.array(caseStudySectionSchema)
  .length(CASE_STUDY_SECTION_KEYS.length)
  .refine((items) => new Set(items.map((item) => item.key)).size === CASE_STUDY_SECTION_KEYS.length);

function isCaseStudySchemaUnavailable(error: unknown) {
  if (!error || typeof error !== "object") return false;
  const candidate = error as { code?: string; meta?: { code?: string } };
  return candidate.code === "P2021" || candidate.code === "P2022" ||
    (candidate.code === "P2010" && ["42P01", "42703"].includes(candidate.meta?.code ?? ""));
}

export async function saveProjectStory(projectId: string, input: unknown) {
  await requireAdmin();
  const parsed = z.object({ story: z.string().trim().max(20000) }).safeParse(input);
  if (!projectId || !parsed.success) {
    return { success: false as const, error: parsed.success ? "Identifiant de projet invalide." : parsed.error.issues[0]?.message ?? "Story invalide." };
  }
  try {
    const overviewId = randomUUID();
    await prisma.$transaction([
      prisma.$executeRaw`
        INSERT INTO "ProjectOverview" ("id", "projectId", "context", "challenge", "objective", "story", "createdAt", "updatedAt")
        VALUES (${overviewId}, ${projectId}, '', '', '', ${parsed.data.story || null}, NOW(), NOW())
        ON CONFLICT ("projectId") DO UPDATE SET "story" = EXCLUDED."story", "updatedAt" = NOW()
      `,
      prisma.$executeRaw`
        UPDATE "ProjectCaseStudySection" SET "overviewId" = (SELECT "id" FROM "ProjectOverview" WHERE "projectId" = ${projectId}), "updatedAt" = NOW()
        WHERE "projectId" = ${projectId} AND "key" = 'STORY'::"ProjectCaseStudySectionKey" AND "overviewId" IS NULL
      `,
    ]);
    return { success: true as const };
  } catch (error) {
    if (isCaseStudySchemaUnavailable(error)) {
      return { success: false as const, error: "Le schéma Case Study doit être migré avant l’enregistrement de Story." };
    }
    console.error("Erreur de sauvegarde Story :", error);
    return { success: false as const, error: "Impossible d’enregistrer Story." };
  }
}

const projectMediaInputSchema = z.object({
  url: z.string().trim().min(1).max(2048).refine((value) => {
    if (value.startsWith("/") && !value.startsWith("//")) return true;
    try {
      const parsed = new URL(value);
      return parsed.protocol === "http:" || parsed.protocol === "https:";
    } catch {
      return false;
    }
  }, "Utilisez une URL HTTP(S) ou un chemin local commençant par /."),
  alt: z.string().trim().max(500).nullable().optional(),
  title: z.string().trim().max(300).nullable().optional(),
  width: z.number().int().min(1).max(50000).nullable().optional(),
  height: z.number().int().min(1).max(50000).nullable().optional(),
});
const projectMediaUpdateSchema = projectMediaInputSchema.partial();
const projectMediaIdSchema = z.string().min(1).max(128).refine((value) => value === value.trim(), "Identifiant invalide.");
const projectMediaPlacementSchema = z.enum(["cover", "mainVisual"]);

type ProjectMediaRow = {
  id: string;
  url: string;
  alt: string | null;
  title: string | null;
  width: number | null;
  height: number | null;
  createdAt: Date;
  updatedAt: Date;
  inCover: boolean;
  inMainVisual: boolean;
  inGallery: boolean;
  inDecisions: boolean;
};

function mediaUsageLabels(media: Pick<ProjectMediaRow, "inCover" | "inMainVisual" | "inGallery" | "inDecisions">) {
  return [
    ...(media.inCover ? ["Couverture du projet"] : []),
    ...(media.inMainVisual ? ["Visuel principal"] : []),
    ...(media.inGallery ? ["Galerie"] : []),
    ...(media.inDecisions ? ["Décision de conception"] : []),
  ];
}

function isDatabaseUniqueViolation(error: unknown) {
  if (!error || typeof error !== "object") return false;
  const candidate = error as { code?: string; meta?: { code?: string } };
  return candidate.code === "P2002" || (candidate.code === "P2010" && candidate.meta?.code === "23505");
}

function projectMediaError(error: unknown, fallback: string) {
  if (!error || typeof error !== "object") return fallback;
  const candidate = error as { code?: string; meta?: { code?: string } };
  if (candidate.code === "P2021" || candidate.code === "P2022" || (candidate.code === "P2010" && ["42P01", "42703"].includes(candidate.meta?.code ?? ""))) {
    return "Le schéma du référentiel média n’est pas disponible. Appliquez d’abord le schéma Case Study.";
  }
  if (isDatabaseUniqueViolation(error)) return "Une URL ou association média entre en conflit avec une contrainte d’unicité.";
  if (candidate.code === "P2003" || (candidate.code === "P2010" && candidate.meta?.code === "23503")) return "Cette opération est bloquée car le média est encore référencé.";
  return fallback;
}

const projectDecisionIdSchema = z.string().trim().min(1).max(128);
const projectDecisionContentSchema = z.object({
  number: z.string().trim().nullable().optional(),
  label: z.string().trim().nullable().optional(),
  heading: z.string().trim().min(1, "Le titre de la décision est requis.").optional(),
  subheading: z.string().trim().nullable().optional(),
  body: z.string().trim().min(1, "L’explication de la décision est requise.").optional(),
  quoteText: z.string().trim().nullable().optional(),
  translation: z.string().trim().nullable().optional(),
  proof: z.string().trim().nullable().optional(),
});
const projectDecisionMediaSchema = z.array(projectDecisionIdSchema)
  .refine((ids) => new Set(ids).size === ids.length, "Un même média ne peut pas être associé deux fois.");
const projectDecisionOrderSchema = z.array(projectDecisionIdSchema)
  .refine((ids) => new Set(ids).size === ids.length, "La liste de décisions contient des doublons.");

type ProjectDecisionRow = {
  id: string;
  number: string | null;
  label: string | null;
  heading: string;
  subheading: string | null;
  body: string;
  quoteText: string | null;
  translation: string | null;
  proof: string | null;
  sortOrder: number;
  media: Array<{
    id: string;
    mediaId: string;
    sortOrder: number;
    url: string;
    alt: string | null;
    title: string | null;
    width: number | null;
    height: number | null;
  }>;
};

function projectDecisionError(error: unknown, fallback: string) {
  if (isCaseStudySchemaUnavailable(error)) {
    return "Le schéma des décisions et du référentiel média doit être appliqué avant cette opération.";
  }
  if (error && typeof error === "object") {
    const candidate = error as { code?: string; meta?: { code?: string } };
    if (candidate.code === "P2003" || (candidate.code === "P2010" && candidate.meta?.code === "23503")) {
      return "Cette opération est bloquée car une relation est encore utilisée.";
    }
    if (candidate.code === "P2002" || (candidate.code === "P2010" && candidate.meta?.code === "23505")) {
      return "Cette association existe déjà. Actualisez les données puis réessayez.";
    }
    if (candidate.code === "P2034") return "Les données ont changé pendant l’opération. Actualisez la page puis réessayez.";
  }
  return fallback;
}

export async function getProjectDecisions(projectId: string) {
  await requireAdmin();
  const parsedProjectId = projectDecisionIdSchema.safeParse(projectId);
  if (!parsedProjectId.success || parsedProjectId.data === "new") {
    return { success: false as const, error: "Identifiant de projet invalide." };
  }
  try {
    const project = await prisma.project.findUnique({ where: { id: parsedProjectId.data }, select: { id: true } });
    if (!project) return { success: false as const, error: "Projet introuvable." };
    const rows = await prisma.projectDecision.findMany({
      where: { projectId: project.id },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      include: {
        media: {
          orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
          include: { media: { select: { id: true, url: true, alt: true, title: true, width: true, height: true } } },
        },
      },
    });
    const decisions: ProjectDecisionRow[] = rows.map(({ media, ...decision }) => ({
      ...decision,
      media: media.map(({ id, mediaId, sortOrder, media: projectMedia }) => ({
        id, mediaId, sortOrder, url: projectMedia.url, alt: projectMedia.alt,
        title: projectMedia.title, width: projectMedia.width, height: projectMedia.height,
      })),
    }));
    return { success: true as const, decisions };
  } catch (error) {
    console.error("Erreur de chargement des décisions :", error);
    return { success: false as const, error: projectDecisionError(error, "Impossible de charger les décisions du projet.") };
  }
}

export async function createProjectDecision(projectId: string, input: unknown) {
  await requireAdmin();
  const parsedProjectId = projectDecisionIdSchema.safeParse(projectId);
  const parsed = projectDecisionContentSchema.extend({ heading: z.string().trim().min(1), body: z.string().trim().min(1) }).safeParse(input);
  if (!parsedProjectId.success || parsedProjectId.data === "new") return { success: false as const, error: "Identifiant de projet invalide." };
  if (!parsed.success) return { success: false as const, error: parsed.error.issues[0]?.message ?? "Contenu de décision invalide." };
  try {
    const id = randomUUID();
    const created = await prisma.$transaction(async (tx) => {
      const project = await tx.project.findUnique({ where: { id: parsedProjectId.data }, select: { id: true } });
      if (!project) return null;
      const maximum = await tx.projectDecision.aggregate({ where: { projectId: project.id }, _max: { sortOrder: true } });
      return tx.projectDecision.create({
        data: {
          id,
          projectId: project.id,
          ...parsed.data,
          sortOrder: (maximum._max.sortOrder ?? -1) + 1,
        },
        select: { id: true },
      });
    }, { isolationLevel: "Serializable" });
    if (!created) return { success: false as const, error: "Projet introuvable." };
    return { success: true as const, id: created.id };
  } catch (error) {
    console.error("Erreur de création d’une décision :", error);
    return { success: false as const, error: projectDecisionError(error, "Impossible de créer cette décision.") };
  }
}

export async function updateProjectDecision(projectId: string, decisionId: string, input: unknown) {
  await requireAdmin();
  const parsedProjectId = projectDecisionIdSchema.safeParse(projectId);
  const parsedDecisionId = projectDecisionIdSchema.safeParse(decisionId);
  const parsed = projectDecisionContentSchema.safeParse(input);
  if (!parsedProjectId.success || parsedProjectId.data === "new" || !parsedDecisionId.success) return { success: false as const, error: "Identifiant de projet ou de décision invalide." };
  if (!parsed.success || Object.keys(parsed.data).length === 0) return { success: false as const, error: parsed.success ? "Aucun champ à mettre à jour." : parsed.error.issues[0]?.message ?? "Contenu de décision invalide." };
  try {
    const result = await prisma.projectDecision.updateMany({
      where: { id: parsedDecisionId.data, projectId: parsedProjectId.data },
      data: parsed.data,
    });
    return result.count === 1 ? { success: true as const } : { success: false as const, error: "Décision introuvable dans ce projet." };
  } catch (error) {
    console.error("Erreur de mise à jour d’une décision :", error);
    return { success: false as const, error: projectDecisionError(error, "Impossible d’enregistrer cette décision.") };
  }
}

export async function deleteProjectDecision(projectId: string, decisionId: string) {
  await requireAdmin();
  const parsedProjectId = projectDecisionIdSchema.safeParse(projectId);
  const parsedDecisionId = projectDecisionIdSchema.safeParse(decisionId);
  if (!parsedProjectId.success || parsedProjectId.data === "new" || !parsedDecisionId.success) return { success: false as const, error: "Identifiant de projet ou de décision invalide." };
  try {
    const deleted = await prisma.projectDecision.deleteMany({ where: { id: parsedDecisionId.data, projectId: parsedProjectId.data } });
    return deleted.count === 1 ? { success: true as const } : { success: false as const, error: "Décision introuvable dans ce projet." };
  } catch (error) {
    console.error("Erreur de suppression d’une décision :", error);
    return { success: false as const, error: projectDecisionError(error, "Impossible de supprimer cette décision.") };
  }
}

export async function reorderProjectDecisions(projectId: string, decisionIds: unknown) {
  await requireAdmin();
  const parsedProjectId = projectDecisionIdSchema.safeParse(projectId);
  const parsedIds = projectDecisionOrderSchema.safeParse(decisionIds);
  if (!parsedProjectId.success || parsedProjectId.data === "new" || !parsedIds.success) return { success: false as const, error: "Ordre de décisions invalide." };
  try {
    await prisma.$transaction(async (tx) => {
      const project = await tx.project.findUnique({ where: { id: parsedProjectId.data }, select: { id: true } });
      if (!project) throw new Error("PROJECT_NOT_FOUND");
      const current = await tx.projectDecision.findMany({
        where: { projectId: project.id },
        select: { id: true },
        orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      });
      const currentIds = new Set(current.map((row) => row.id));
      if (current.length !== parsedIds.data.length || parsedIds.data.some((id) => !currentIds.has(id))) throw new Error("DECISIONS_MEMBERSHIP_MISMATCH");
      for (const [sortOrder, id] of parsedIds.data.entries()) {
        const update = await tx.projectDecision.updateMany({ where: { id, projectId: project.id }, data: { sortOrder } });
        if (update.count !== 1) throw new Error("DECISIONS_MEMBERSHIP_MISMATCH");
      }
    }, { isolationLevel: "Serializable" });
    return { success: true as const };
  } catch (error) {
    if (error instanceof Error && error.message === "PROJECT_NOT_FOUND") return { success: false as const, error: "Projet introuvable." };
    if (error instanceof Error && error.message === "DECISIONS_MEMBERSHIP_MISMATCH") return { success: false as const, error: "La liste des décisions a changé. Actualisez la page puis réessayez." };
    console.error("Erreur de réorganisation des décisions :", error);
    return { success: false as const, error: projectDecisionError(error, "Impossible de réordonner les décisions.") };
  }
}

export async function setProjectDecisionMedia(projectId: string, decisionId: string, mediaIds: unknown) {
  await requireAdmin();
  const parsedProjectId = projectDecisionIdSchema.safeParse(projectId);
  const parsedDecisionId = projectDecisionIdSchema.safeParse(decisionId);
  const parsedMediaIds = projectDecisionMediaSchema.safeParse(mediaIds);
  if (!parsedProjectId.success || parsedProjectId.data === "new" || !parsedDecisionId.success) return { success: false as const, error: "Identifiant de projet ou de décision invalide." };
  if (!parsedMediaIds.success) return { success: false as const, error: parsedMediaIds.error.issues[0]?.message ?? "Liste de médias invalide." };
  try {
    await prisma.$transaction(async (tx) => {
      const decision = await tx.projectDecision.findFirst({
        where: { id: parsedDecisionId.data, projectId: parsedProjectId.data },
        select: { id: true },
      });
      if (!decision) throw new Error("DECISION_NOT_IN_PROJECT");
      const media = parsedMediaIds.data.length
        ? await tx.projectMedia.findMany({
            where: { projectId: parsedProjectId.data, id: { in: parsedMediaIds.data } },
            select: { id: true },
          })
        : [];
      if (media.length !== parsedMediaIds.data.length) throw new Error("MEDIA_NOT_IN_PROJECT");
      if (parsedMediaIds.data.length) {
        await tx.projectDecisionMedia.deleteMany({
          where: { decisionId: decision.id, mediaId: { notIn: parsedMediaIds.data } },
        });
      } else {
        await tx.projectDecisionMedia.deleteMany({ where: { decisionId: decision.id } });
      }
      for (const [sortOrder, mediaId] of parsedMediaIds.data.entries()) {
        await tx.projectDecisionMedia.upsert({
          where: { decisionId_mediaId: { decisionId: decision.id, mediaId } },
          create: { id: randomUUID(), decisionId: decision.id, mediaId, sortOrder },
          update: { sortOrder },
        });
      }
    });
    return { success: true as const };
  } catch (error) {
    if (error instanceof Error && error.message === "DECISION_NOT_IN_PROJECT") return { success: false as const, error: "Décision introuvable dans ce projet." };
    if (error instanceof Error && error.message === "MEDIA_NOT_IN_PROJECT") return { success: false as const, error: "Un ou plusieurs médias ne sont pas associés à ce projet." };
    console.error("Erreur de mise à jour des visuels d’une décision :", error);
    return { success: false as const, error: projectDecisionError(error, "Impossible d’enregistrer les visuels de cette décision.") };
  }
}

const projectVisualSystemIdSchema = z.string().trim().min(1).max(128);
const visualSystemContentSchema = z.object({
  heading: z.string().trim().min(1, "Le titre du système visuel est requis.").optional(),
  body: z.string().trim().min(1, "La description du système visuel est requise.").optional(),
});
const visualColorInputSchema = z.object({
  name: z.string().trim().min(1, "Le nom de la couleur est requis."),
  hex: z.string().trim().min(1, "La valeur de couleur est requise."),
});
const visualColorUpdateSchema = visualColorInputSchema.partial();
const visualFontStyleSchema = z.enum(["DISPLAY", "HEADING", "BODY", "CAPTION"]);
const visualFontInputSchema = z.object({
  name: z.string().trim().min(1, "Le nom de la typographie est requis."),
  use: z.string().trim().min(1, "L’usage de la typographie est requis."),
  sample: z.string().trim().min(1, "Le spécimen typographique est requis."),
  style: visualFontStyleSchema,
});
const visualFontUpdateSchema = visualFontInputSchema.partial();
const visualSystemOrderSchema = z.array(projectVisualSystemIdSchema)
  .refine((ids) => new Set(ids).size === ids.length, "La liste contient des doublons.");

function projectVisualSystemError(error: unknown, fallback: string) {
  if (isCaseStudySchemaUnavailable(error)) return "Le schéma Visual System doit être appliqué avant cette opération.";
  if (error && typeof error === "object") {
    const candidate = error as { code?: string };
    if (candidate.code === "P2034") return "Les données ont changé pendant l’opération. Actualisez puis réessayez.";
    if (candidate.code === "P2003") return "Cette opération est bloquée car un élément est encore référencé.";
  }
  return fallback;
}

async function getVisualSystemForProject(projectId: string) {
  return prisma.projectVisualSystem.findUnique({
    where: { projectId },
    select: { id: true, projectId: true },
  });
}

export async function getProjectVisualSystem(projectId: string) {
  await requireAdmin();
  const parsedProjectId = projectVisualSystemIdSchema.safeParse(projectId);
  if (!parsedProjectId.success || parsedProjectId.data === "new") return { success: false as const, error: "Identifiant de projet invalide." };
  try {
    const project = await prisma.project.findUnique({ where: { id: parsedProjectId.data }, select: { id: true } });
    if (!project) return { success: false as const, error: "Projet introuvable." };
    const system = await prisma.projectVisualSystem.findUnique({
      where: { projectId: project.id },
      include: {
        colors: { orderBy: [{ sortOrder: "asc" }, { id: "asc" }] },
        fonts: { orderBy: [{ sortOrder: "asc" }, { id: "asc" }] },
      },
    });
    return { success: true as const, system };
  } catch (error) {
    console.error("Erreur de chargement du système visuel :", error);
    return { success: false as const, error: projectVisualSystemError(error, "Impossible de charger le système visuel.") };
  }
}

export async function saveProjectVisualSystem(projectId: string, input: unknown) {
  await requireAdmin();
  const parsedProjectId = projectVisualSystemIdSchema.safeParse(projectId);
  const parsed = visualSystemContentSchema.safeParse(input);
  if (!parsedProjectId.success || parsedProjectId.data === "new") return { success: false as const, error: "Identifiant de projet invalide." };
  if (!parsed.success || Object.keys(parsed.data).length === 0) return { success: false as const, error: parsed.success ? "Aucun champ à enregistrer." : parsed.error.issues[0]?.message ?? "Informations invalides." };
  try {
    const result = await prisma.$transaction(async (tx) => {
      const project = await tx.project.findUnique({ where: { id: parsedProjectId.data }, select: { id: true } });
      if (!project) return null;
      const existing = await tx.projectVisualSystem.findUnique({ where: { projectId: project.id }, select: { id: true } });
      if (existing) {
        await tx.projectVisualSystem.update({ where: { id: existing.id }, data: parsed.data });
        // Repair only the data link; visibility and section ordering stay untouched.
        await tx.projectCaseStudySection.updateMany({
          where: { projectId: project.id, key: "VISUAL_SYSTEM", visualSystemId: null },
          data: { visualSystemId: existing.id },
        });
        return { id: existing.id, created: false };
      }
      if (parsed.data.heading === undefined || parsed.data.body === undefined) throw new Error("VISUAL_SYSTEM_CONTENT_REQUIRED");
      const created = await tx.projectVisualSystem.create({
        data: { projectId: project.id, heading: parsed.data.heading, body: parsed.data.body },
        select: { id: true },
      });
      // Link data to the existing section configuration without altering its visibility or position.
      await tx.projectCaseStudySection.updateMany({
        where: { projectId: project.id, key: "VISUAL_SYSTEM", visualSystemId: null },
        data: { visualSystemId: created.id },
      });
      return { id: created.id, created: true };
    });
    if (!result) return { success: false as const, error: "Projet introuvable." };
    return { success: true as const, ...result };
  } catch (error) {
    if (error instanceof Error && error.message === "VISUAL_SYSTEM_CONTENT_REQUIRED") return { success: false as const, error: "Renseignez le titre et la description pour créer le système visuel." };
    console.error("Erreur d’enregistrement du système visuel :", error);
    return { success: false as const, error: projectVisualSystemError(error, "Impossible d’enregistrer le système visuel.") };
  }
}

export async function createProjectVisualColor(projectId: string, input: unknown) {
  await requireAdmin();
  const parsedProjectId = projectVisualSystemIdSchema.safeParse(projectId);
  const parsed = visualColorInputSchema.safeParse(input);
  if (!parsedProjectId.success || parsedProjectId.data === "new") return { success: false as const, error: "Identifiant de projet invalide." };
  if (!parsed.success) return { success: false as const, error: parsed.error.issues[0]?.message ?? "Couleur invalide." };
  try {
    const created = await prisma.$transaction(async (tx) => {
      const system = await tx.projectVisualSystem.findUnique({ where: { projectId: parsedProjectId.data }, select: { id: true } });
      if (!system) return null;
      const maximum = await tx.projectVisualColor.aggregate({ where: { visualSystemId: system.id }, _max: { sortOrder: true } });
      return tx.projectVisualColor.create({ data: { ...parsed.data, visualSystemId: system.id, sortOrder: (maximum._max.sortOrder ?? -1) + 1 } });
    }, { isolationLevel: "Serializable" });
    return created ? { success: true as const, item: created } : { success: false as const, error: "Créez d’abord le système visuel du projet." };
  } catch (error) {
    console.error("Erreur de création d’une couleur :", error);
    return { success: false as const, error: projectVisualSystemError(error, "Impossible d’ajouter cette couleur.") };
  }
}

export async function updateProjectVisualColor(projectId: string, colorId: string, input: unknown) {
  await requireAdmin();
  const parsedProjectId = projectVisualSystemIdSchema.safeParse(projectId);
  const parsedColorId = projectVisualSystemIdSchema.safeParse(colorId);
  const parsed = visualColorUpdateSchema.safeParse(input);
  if (!parsedProjectId.success || parsedProjectId.data === "new" || !parsedColorId.success) return { success: false as const, error: "Identifiant de projet ou de couleur invalide." };
  if (!parsed.success || Object.keys(parsed.data).length === 0) return { success: false as const, error: parsed.success ? "Aucun champ à mettre à jour." : parsed.error.issues[0]?.message ?? "Couleur invalide." };
  try {
    const system = await getVisualSystemForProject(parsedProjectId.data);
    if (!system) return { success: false as const, error: "Système visuel introuvable pour ce projet." };
    const result = await prisma.projectVisualColor.updateMany({ where: { id: parsedColorId.data, visualSystemId: system.id }, data: parsed.data });
    return result.count === 1 ? { success: true as const } : { success: false as const, error: "Couleur introuvable dans ce projet." };
  } catch (error) {
    console.error("Erreur de mise à jour d’une couleur :", error);
    return { success: false as const, error: projectVisualSystemError(error, "Impossible d’enregistrer cette couleur.") };
  }
}

export async function deleteProjectVisualColor(projectId: string, colorId: string) {
  await requireAdmin();
  const parsedProjectId = projectVisualSystemIdSchema.safeParse(projectId);
  const parsedColorId = projectVisualSystemIdSchema.safeParse(colorId);
  if (!parsedProjectId.success || parsedProjectId.data === "new" || !parsedColorId.success) return { success: false as const, error: "Identifiant de projet ou de couleur invalide." };
  try {
    const system = await getVisualSystemForProject(parsedProjectId.data);
    if (!system) return { success: false as const, error: "Système visuel introuvable pour ce projet." };
    const result = await prisma.projectVisualColor.deleteMany({ where: { id: parsedColorId.data, visualSystemId: system.id } });
    return result.count === 1 ? { success: true as const } : { success: false as const, error: "Couleur introuvable dans ce projet." };
  } catch (error) {
    console.error("Erreur de suppression d’une couleur :", error);
    return { success: false as const, error: projectVisualSystemError(error, "Impossible de supprimer cette couleur.") };
  }
}

export async function reorderProjectVisualColors(projectId: string, colorIds: unknown) {
  await requireAdmin();
  const parsedProjectId = projectVisualSystemIdSchema.safeParse(projectId);
  const parsedIds = visualSystemOrderSchema.safeParse(colorIds);
  if (!parsedProjectId.success || parsedProjectId.data === "new" || !parsedIds.success) return { success: false as const, error: "Ordre des couleurs invalide." };
  try {
    await prisma.$transaction(async (tx) => {
      const system = await tx.projectVisualSystem.findUnique({ where: { projectId: parsedProjectId.data }, select: { id: true } });
      if (!system) throw new Error("VISUAL_SYSTEM_NOT_FOUND");
      const current = await tx.projectVisualColor.findMany({ where: { visualSystemId: system.id }, select: { id: true } });
      const currentIds = new Set(current.map((item) => item.id));
      if (current.length !== parsedIds.data.length || parsedIds.data.some((id) => !currentIds.has(id))) throw new Error("VISUAL_COLOR_SET_CHANGED");
      for (const [sortOrder, id] of parsedIds.data.entries()) {
        const result = await tx.projectVisualColor.updateMany({ where: { id, visualSystemId: system.id }, data: { sortOrder } });
        if (result.count !== 1) throw new Error("VISUAL_COLOR_SET_CHANGED");
      }
    }, { isolationLevel: "Serializable" });
    return { success: true as const };
  } catch (error) {
    if (error instanceof Error && error.message === "VISUAL_SYSTEM_NOT_FOUND") return { success: false as const, error: "Système visuel introuvable pour ce projet." };
    if (error instanceof Error && error.message === "VISUAL_COLOR_SET_CHANGED") return { success: false as const, error: "La palette a changé. Actualisez puis réessayez." };
    console.error("Erreur de réorganisation des couleurs :", error);
    return { success: false as const, error: projectVisualSystemError(error, "Impossible de réordonner les couleurs.") };
  }
}

export async function createProjectVisualFont(projectId: string, input: unknown) {
  await requireAdmin();
  const parsedProjectId = projectVisualSystemIdSchema.safeParse(projectId);
  const parsed = visualFontInputSchema.safeParse(input);
  if (!parsedProjectId.success || parsedProjectId.data === "new") return { success: false as const, error: "Identifiant de projet invalide." };
  if (!parsed.success) return { success: false as const, error: parsed.error.issues[0]?.message ?? "Typographie invalide." };
  try {
    const created = await prisma.$transaction(async (tx) => {
      const system = await tx.projectVisualSystem.findUnique({ where: { projectId: parsedProjectId.data }, select: { id: true } });
      if (!system) return null;
      const maximum = await tx.projectVisualFont.aggregate({ where: { visualSystemId: system.id }, _max: { sortOrder: true } });
      return tx.projectVisualFont.create({ data: { ...parsed.data, visualSystemId: system.id, sortOrder: (maximum._max.sortOrder ?? -1) + 1 } });
    }, { isolationLevel: "Serializable" });
    return created ? { success: true as const, item: created } : { success: false as const, error: "Créez d’abord le système visuel du projet." };
  } catch (error) {
    console.error("Erreur de création d’une typographie :", error);
    return { success: false as const, error: projectVisualSystemError(error, "Impossible d’ajouter cette typographie.") };
  }
}

export async function updateProjectVisualFont(projectId: string, fontId: string, input: unknown) {
  await requireAdmin();
  const parsedProjectId = projectVisualSystemIdSchema.safeParse(projectId);
  const parsedFontId = projectVisualSystemIdSchema.safeParse(fontId);
  const parsed = visualFontUpdateSchema.safeParse(input);
  if (!parsedProjectId.success || parsedProjectId.data === "new" || !parsedFontId.success) return { success: false as const, error: "Identifiant de projet ou de typographie invalide." };
  if (!parsed.success || Object.keys(parsed.data).length === 0) return { success: false as const, error: parsed.success ? "Aucun champ à mettre à jour." : parsed.error.issues[0]?.message ?? "Typographie invalide." };
  try {
    const system = await getVisualSystemForProject(parsedProjectId.data);
    if (!system) return { success: false as const, error: "Système visuel introuvable pour ce projet." };
    const result = await prisma.projectVisualFont.updateMany({ where: { id: parsedFontId.data, visualSystemId: system.id }, data: parsed.data });
    return result.count === 1 ? { success: true as const } : { success: false as const, error: "Typographie introuvable dans ce projet." };
  } catch (error) {
    console.error("Erreur de mise à jour d’une typographie :", error);
    return { success: false as const, error: projectVisualSystemError(error, "Impossible d’enregistrer cette typographie.") };
  }
}

export async function deleteProjectVisualFont(projectId: string, fontId: string) {
  await requireAdmin();
  const parsedProjectId = projectVisualSystemIdSchema.safeParse(projectId);
  const parsedFontId = projectVisualSystemIdSchema.safeParse(fontId);
  if (!parsedProjectId.success || parsedProjectId.data === "new" || !parsedFontId.success) return { success: false as const, error: "Identifiant de projet ou de typographie invalide." };
  try {
    const system = await getVisualSystemForProject(parsedProjectId.data);
    if (!system) return { success: false as const, error: "Système visuel introuvable pour ce projet." };
    const result = await prisma.projectVisualFont.deleteMany({ where: { id: parsedFontId.data, visualSystemId: system.id } });
    return result.count === 1 ? { success: true as const } : { success: false as const, error: "Typographie introuvable dans ce projet." };
  } catch (error) {
    console.error("Erreur de suppression d’une typographie :", error);
    return { success: false as const, error: projectVisualSystemError(error, "Impossible de supprimer cette typographie.") };
  }
}

export async function reorderProjectVisualFonts(projectId: string, fontIds: unknown) {
  await requireAdmin();
  const parsedProjectId = projectVisualSystemIdSchema.safeParse(projectId);
  const parsedIds = visualSystemOrderSchema.safeParse(fontIds);
  if (!parsedProjectId.success || parsedProjectId.data === "new" || !parsedIds.success) return { success: false as const, error: "Ordre des typographies invalide." };
  try {
    await prisma.$transaction(async (tx) => {
      const system = await tx.projectVisualSystem.findUnique({ where: { projectId: parsedProjectId.data }, select: { id: true } });
      if (!system) throw new Error("VISUAL_SYSTEM_NOT_FOUND");
      const current = await tx.projectVisualFont.findMany({ where: { visualSystemId: system.id }, select: { id: true } });
      const currentIds = new Set(current.map((item) => item.id));
      if (current.length !== parsedIds.data.length || parsedIds.data.some((id) => !currentIds.has(id))) throw new Error("VISUAL_FONT_SET_CHANGED");
      for (const [sortOrder, id] of parsedIds.data.entries()) {
        const result = await tx.projectVisualFont.updateMany({ where: { id, visualSystemId: system.id }, data: { sortOrder } });
        if (result.count !== 1) throw new Error("VISUAL_FONT_SET_CHANGED");
      }
    }, { isolationLevel: "Serializable" });
    return { success: true as const };
  } catch (error) {
    if (error instanceof Error && error.message === "VISUAL_SYSTEM_NOT_FOUND") return { success: false as const, error: "Système visuel introuvable pour ce projet." };
    if (error instanceof Error && error.message === "VISUAL_FONT_SET_CHANGED") return { success: false as const, error: "Les typographies ont changé. Actualisez puis réessayez." };
    console.error("Erreur de réorganisation des typographies :", error);
    return { success: false as const, error: projectVisualSystemError(error, "Impossible de réordonner les typographies.") };
  }
}

const projectBuildIdSchema = z.string().trim().min(1).max(128);
const projectBuildContentSchema = z.object({
  heading: z.string().trim().min(1, "Le titre Build est requis.").optional(),
  body: z.string().trim().min(1, "La description Build est requise.").optional(),
});
const projectBuildNoteSchema = z.object({
  title: z.string().trim().min(1, "Le titre de la note est requis."),
  text: z.string().trim().min(1, "Le contenu de la note est requis."),
});
const projectBuildNoteUpdateSchema = projectBuildNoteSchema.partial();
const projectBuildNoteOrderSchema = z.array(projectBuildIdSchema)
  .refine((ids) => new Set(ids).size === ids.length, "La liste de notes contient des doublons.");

function projectBuildError(error: unknown, fallback: string) {
  if (isCaseStudySchemaUnavailable(error)) return "Le schéma Build doit être appliqué avant cette opération.";
  if (error && typeof error === "object") {
    const candidate = error as { code?: string };
    if (candidate.code === "P2034") return "Les données ont changé pendant l’opération. Actualisez puis réessayez.";
    if (candidate.code === "P2003") return "Cette opération est bloquée car un élément est encore référencé.";
  }
  return fallback;
}

export async function getProjectBuild(projectId: string) {
  await requireAdmin();
  const parsedProjectId = projectBuildIdSchema.safeParse(projectId);
  if (!parsedProjectId.success || parsedProjectId.data === "new") return { success: false as const, error: "Identifiant de projet invalide." };
  try {
    const project = await prisma.project.findUnique({ where: { id: parsedProjectId.data }, select: { id: true } });
    if (!project) return { success: false as const, error: "Projet introuvable." };
    const build = await prisma.projectBuild.findUnique({
      where: { projectId: project.id },
      include: { notes: { orderBy: [{ sortOrder: "asc" }, { id: "asc" }] } },
    });
    return { success: true as const, build };
  } catch (error) {
    console.error("Erreur de chargement des données Build :", error);
    return { success: false as const, error: projectBuildError(error, "Impossible de charger les données Build.") };
  }
}

export async function saveProjectBuild(projectId: string, input: unknown) {
  await requireAdmin();
  const parsedProjectId = projectBuildIdSchema.safeParse(projectId);
  const parsed = projectBuildContentSchema.safeParse(input);
  if (!parsedProjectId.success || parsedProjectId.data === "new") return { success: false as const, error: "Identifiant de projet invalide." };
  if (!parsed.success || Object.keys(parsed.data).length === 0) return { success: false as const, error: parsed.success ? "Aucun champ à enregistrer." : parsed.error.issues[0]?.message ?? "Informations Build invalides." };
  try {
    const result = await prisma.$transaction(async (tx) => {
      const project = await tx.project.findUnique({ where: { id: parsedProjectId.data }, select: { id: true } });
      if (!project) return null;
      const existing = await tx.projectBuild.findUnique({ where: { projectId: project.id }, select: { id: true } });
      if (existing) {
        await tx.projectBuild.update({ where: { id: existing.id }, data: parsed.data });
        await tx.projectCaseStudySection.updateMany({
          where: { projectId: project.id, key: "BUILD", buildId: null },
          data: { buildId: existing.id },
        });
        return { id: existing.id, created: false };
      }
      if (parsed.data.heading === undefined || parsed.data.body === undefined) throw new Error("BUILD_CONTENT_REQUIRED");
      const created = await tx.projectBuild.create({
        data: { projectId: project.id, heading: parsed.data.heading, body: parsed.data.body },
        select: { id: true },
      });
      // Link Build content only; the centralized section visibility and order remain unchanged.
      await tx.projectCaseStudySection.updateMany({
        where: { projectId: project.id, key: "BUILD", buildId: null },
        data: { buildId: created.id },
      });
      return { id: created.id, created: true };
    });
    if (!result) return { success: false as const, error: "Projet introuvable." };
    return { success: true as const, ...result };
  } catch (error) {
    if (error instanceof Error && error.message === "BUILD_CONTENT_REQUIRED") return { success: false as const, error: "Renseignez le titre et la description pour créer Build." };
    console.error("Erreur d’enregistrement Build :", error);
    return { success: false as const, error: projectBuildError(error, "Impossible d’enregistrer Build.") };
  }
}

export async function createProjectBuildNote(projectId: string, input: unknown) {
  await requireAdmin();
  const parsedProjectId = projectBuildIdSchema.safeParse(projectId);
  const parsed = projectBuildNoteSchema.safeParse(input);
  if (!parsedProjectId.success || parsedProjectId.data === "new") return { success: false as const, error: "Identifiant de projet invalide." };
  if (!parsed.success) return { success: false as const, error: parsed.error.issues[0]?.message ?? "Note Build invalide." };
  try {
    const note = await prisma.$transaction(async (tx) => {
      const build = await tx.projectBuild.findUnique({ where: { projectId: parsedProjectId.data }, select: { id: true } });
      if (!build) return null;
      const maximum = await tx.projectBuildNote.aggregate({ where: { buildId: build.id }, _max: { sortOrder: true } });
      return tx.projectBuildNote.create({
        data: { ...parsed.data, buildId: build.id, sortOrder: (maximum._max.sortOrder ?? -1) + 1 },
        select: { id: true, title: true, text: true, sortOrder: true },
      });
    }, { isolationLevel: "Serializable" });
    return note ? { success: true as const, note } : { success: false as const, error: "Créez d’abord les informations générales Build." };
  } catch (error) {
    console.error("Erreur de création d’une note Build :", error);
    return { success: false as const, error: projectBuildError(error, "Impossible d’ajouter cette note.") };
  }
}

export async function updateProjectBuildNote(projectId: string, noteId: string, input: unknown) {
  await requireAdmin();
  const parsedProjectId = projectBuildIdSchema.safeParse(projectId);
  const parsedNoteId = projectBuildIdSchema.safeParse(noteId);
  const parsed = projectBuildNoteUpdateSchema.safeParse(input);
  if (!parsedProjectId.success || parsedProjectId.data === "new" || !parsedNoteId.success) return { success: false as const, error: "Identifiant de projet ou de note invalide." };
  if (!parsed.success || Object.keys(parsed.data).length === 0) return { success: false as const, error: parsed.success ? "Aucun champ à mettre à jour." : parsed.error.issues[0]?.message ?? "Note Build invalide." };
  try {
    const build = await prisma.projectBuild.findUnique({ where: { projectId: parsedProjectId.data }, select: { id: true } });
    if (!build) return { success: false as const, error: "Build introuvable pour ce projet." };
    const result = await prisma.projectBuildNote.updateMany({
      where: { id: parsedNoteId.data, buildId: build.id },
      data: parsed.data,
    });
    return result.count === 1 ? { success: true as const } : { success: false as const, error: "Note introuvable dans le Build de ce projet." };
  } catch (error) {
    console.error("Erreur de mise à jour d’une note Build :", error);
    return { success: false as const, error: projectBuildError(error, "Impossible d’enregistrer cette note.") };
  }
}

export async function deleteProjectBuildNote(projectId: string, noteId: string) {
  await requireAdmin();
  const parsedProjectId = projectBuildIdSchema.safeParse(projectId);
  const parsedNoteId = projectBuildIdSchema.safeParse(noteId);
  if (!parsedProjectId.success || parsedProjectId.data === "new" || !parsedNoteId.success) return { success: false as const, error: "Identifiant de projet ou de note invalide." };
  try {
    const build = await prisma.projectBuild.findUnique({ where: { projectId: parsedProjectId.data }, select: { id: true } });
    if (!build) return { success: false as const, error: "Build introuvable pour ce projet." };
    const deleted = await prisma.projectBuildNote.deleteMany({ where: { id: parsedNoteId.data, buildId: build.id } });
    return deleted.count === 1 ? { success: true as const } : { success: false as const, error: "Note introuvable dans le Build de ce projet." };
  } catch (error) {
    console.error("Erreur de suppression d’une note Build :", error);
    return { success: false as const, error: projectBuildError(error, "Impossible de supprimer cette note.") };
  }
}

export async function reorderProjectBuildNotes(projectId: string, noteIds: unknown) {
  await requireAdmin();
  const parsedProjectId = projectBuildIdSchema.safeParse(projectId);
  const parsedIds = projectBuildNoteOrderSchema.safeParse(noteIds);
  if (!parsedProjectId.success || parsedProjectId.data === "new" || !parsedIds.success) return { success: false as const, error: "Ordre des notes invalide." };
  try {
    await prisma.$transaction(async (tx) => {
      const project = await tx.project.findUnique({ where: { id: parsedProjectId.data }, select: { build: { select: { id: true } } } });
      if (!project?.build) throw new Error("BUILD_NOT_FOUND");
      const current = await tx.projectBuildNote.findMany({ where: { buildId: project.build.id }, select: { id: true } });
      const currentIds = new Set(current.map((note) => note.id));
      if (current.length !== parsedIds.data.length || parsedIds.data.some((id) => !currentIds.has(id))) throw new Error("BUILD_NOTE_SET_CHANGED");
      for (const [sortOrder, id] of parsedIds.data.entries()) {
        const result = await tx.projectBuildNote.updateMany({ where: { id, buildId: project.build.id }, data: { sortOrder } });
        if (result.count !== 1) throw new Error("BUILD_NOTE_SET_CHANGED");
      }
    }, { isolationLevel: "Serializable" });
    return { success: true as const };
  } catch (error) {
    if (error instanceof Error && error.message === "BUILD_NOT_FOUND") return { success: false as const, error: "Build introuvable pour ce projet." };
    if (error instanceof Error && error.message === "BUILD_NOTE_SET_CHANGED") return { success: false as const, error: "Les notes ont changé. Actualisez la page puis réessayez." };
    console.error("Erreur de réorganisation des notes Build :", error);
    return { success: false as const, error: projectBuildError(error, "Impossible de réordonner les notes.") };
  }
}


const projectStructureIdSchema = z.string().trim().min(1).max(128);
const projectStructureContentSchema = z.object({
  heading: z.string().trim().min(1, "Le titre Structure est requis.").optional(),
  body: z.string().trim().min(1, "La description Structure est requise.").optional(),
});
const projectStructurePageInputSchema = z.object({
  title: z.string().trim().min(1, "Le titre de la page est requis."),
  description: z.string().trim().min(1, "La description de la page est requise."),
});
const projectStructurePageUpdateSchema = projectStructurePageInputSchema.partial();
const projectStructurePageOrderSchema = z.array(projectStructureIdSchema)
  .refine((ids) => new Set(ids).size === ids.length, "La liste des pages contient des doublons.");

function projectStructureError(error: unknown, fallback: string) {
  if (isCaseStudySchemaUnavailable(error)) return "Le schéma Structure doit être appliqué avant cette opération.";
  if (error && typeof error === "object") {
    const candidate = error as { code?: string; meta?: { code?: string } };
    if (candidate.code === "P2003" || (candidate.code === "P2010" && candidate.meta?.code === "23503")) {
      return "Cette opération est bloquée car une relation est encore utilisée.";
    }
    if (candidate.code === "P2034") return "Les données ont changé pendant l'opération. Actualisez puis réessayez.";
  }
  return fallback;
}

async function getStructureForProject(projectId: string) {
  return prisma.projectPageStructure.findUnique({ where: { projectId }, select: { id: true } });
}

export async function getProjectStructure(projectId: string) {
  await requireAdmin();
  const parsedProjectId = projectStructureIdSchema.safeParse(projectId);
  if (!parsedProjectId.success || parsedProjectId.data === "new") return { success: false as const, error: "Identifiant de projet invalide." };
  try {
    const project = await prisma.project.findUnique({ where: { id: parsedProjectId.data }, select: { id: true } });
    if (!project) return { success: false as const, error: "Projet introuvable." };
    const structure = await prisma.projectPageStructure.findUnique({
      where: { projectId: project.id },
      include: { pages: { orderBy: [{ sortOrder: "asc" }, { id: "asc" }] } },
    });
    return { success: true as const, structure };
  } catch (error) {
    console.error("Erreur de chargement de Structure :", error);
    return { success: false as const, error: projectStructureError(error, "Impossible de charger les données Structure.") };
  }
}

export async function saveProjectStructure(projectId: string, input: unknown) {
  await requireAdmin();
  const parsedProjectId = projectStructureIdSchema.safeParse(projectId);
  const parsed = projectStructureContentSchema.safeParse(input);
  if (!parsedProjectId.success || parsedProjectId.data === "new") return { success: false as const, error: "Identifiant de projet invalide." };
  if (!parsed.success || Object.keys(parsed.data).length === 0) return { success: false as const, error: parsed.success ? "Aucun champ à enregistrer." : parsed.error.issues[0]?.message ?? "Informations Structure invalides." };
  try {
    const result = await prisma.$transaction(async (tx) => {
      const project = await tx.project.findUnique({ where: { id: parsedProjectId.data }, select: { id: true } });
      if (!project) return null;
      const existing = await tx.projectPageStructure.findUnique({ where: { projectId: project.id }, select: { id: true } });
      if (existing) {
        await tx.projectPageStructure.update({ where: { id: existing.id }, data: parsed.data });
        await tx.projectCaseStudySection.updateMany({
          where: { projectId: project.id, key: "STRUCTURE", pageStructureId: null },
          data: { pageStructureId: existing.id },
        });
        return { id: existing.id, created: false };
      }
      if (parsed.data.heading === undefined || parsed.data.body === undefined) throw new Error("STRUCTURE_CONTENT_REQUIRED");
      const created = await tx.projectPageStructure.create({
        data: { projectId: project.id, heading: parsed.data.heading, body: parsed.data.body },
        select: { id: true },
      });
      await tx.projectCaseStudySection.updateMany({
        where: { projectId: project.id, key: "STRUCTURE", pageStructureId: null },
        data: { pageStructureId: created.id },
      });
      return { id: created.id, created: true };
    });
    if (!result) return { success: false as const, error: "Projet introuvable." };
    return { success: true as const, ...result };
  } catch (error) {
    if (error instanceof Error && error.message === "STRUCTURE_CONTENT_REQUIRED") return { success: false as const, error: "Renseignez le titre et la description pour créer Structure." };
    console.error("Erreur d'enregistrement Structure :", error);
    return { success: false as const, error: projectStructureError(error, "Impossible d'enregistrer Structure.") };
  }
}

export async function createProjectStructurePage(projectId: string, input: unknown) {
  await requireAdmin();
  const parsedProjectId = projectStructureIdSchema.safeParse(projectId);
  const parsed = projectStructurePageInputSchema.safeParse(input);
  if (!parsedProjectId.success || parsedProjectId.data === "new") return { success: false as const, error: "Identifiant de projet invalide." };
  if (!parsed.success) return { success: false as const, error: parsed.error.issues[0]?.message ?? "Page Structure invalide." };
  try {
    const page = await prisma.$transaction(async (tx) => {
      const structure = await tx.projectPageStructure.findUnique({ where: { projectId: parsedProjectId.data }, select: { id: true } });
      if (!structure) return null;
      const maximum = await tx.projectStructurePage.aggregate({ where: { structureId: structure.id }, _max: { sortOrder: true } });
      return tx.projectStructurePage.create({
        data: { ...parsed.data, structureId: structure.id, sortOrder: (maximum._max.sortOrder ?? -1) + 1 },
        select: { id: true, title: true, description: true, sortOrder: true },
      });
    }, { isolationLevel: "Serializable" });
    return page ? { success: true as const, page } : { success: false as const, error: "Créez d'abord les informations générales Structure." };
  } catch (error) {
    console.error("Erreur de création d'une page Structure :", error);
    return { success: false as const, error: projectStructureError(error, "Impossible d'ajouter cette page.") };
  }
}

export async function updateProjectStructurePage(projectId: string, pageId: string, input: unknown) {
  await requireAdmin();
  const parsedProjectId = projectStructureIdSchema.safeParse(projectId);
  const parsedPageId = projectStructureIdSchema.safeParse(pageId);
  const parsed = projectStructurePageUpdateSchema.safeParse(input);
  if (!parsedProjectId.success || parsedProjectId.data === "new" || !parsedPageId.success) return { success: false as const, error: "Identifiant de projet ou de page invalide." };
  if (!parsed.success || Object.keys(parsed.data).length === 0) return { success: false as const, error: parsed.success ? "Aucun champ à mettre à jour." : parsed.error.issues[0]?.message ?? "Page Structure invalide." };
  try {
    const structure = await getStructureForProject(parsedProjectId.data);
    if (!structure) return { success: false as const, error: "Structure introuvable pour ce projet." };
    const result = await prisma.projectStructurePage.updateMany({
      where: { id: parsedPageId.data, structureId: structure.id },
      data: parsed.data,
    });
    return result.count === 1 ? { success: true as const } : { success: false as const, error: "Page introuvable dans la Structure de ce projet." };
  } catch (error) {
    console.error("Erreur de mise à jour d'une page Structure :", error);
    return { success: false as const, error: projectStructureError(error, "Impossible d'enregistrer cette page.") };
  }
}

export async function deleteProjectStructurePage(projectId: string, pageId: string) {
  await requireAdmin();
  const parsedProjectId = projectStructureIdSchema.safeParse(projectId);
  const parsedPageId = projectStructureIdSchema.safeParse(pageId);
  if (!parsedProjectId.success || parsedProjectId.data === "new" || !parsedPageId.success) return { success: false as const, error: "Identifiant de projet ou de page invalide." };
  try {
    const structure = await getStructureForProject(parsedProjectId.data);
    if (!structure) return { success: false as const, error: "Structure introuvable pour ce projet." };
    const result = await prisma.projectStructurePage.deleteMany({ where: { id: parsedPageId.data, structureId: structure.id } });
    return result.count === 1 ? { success: true as const } : { success: false as const, error: "Page introuvable dans la Structure de ce projet." };
  } catch (error) {
    console.error("Erreur de suppression d'une page Structure :", error);
    return { success: false as const, error: projectStructureError(error, "Impossible de supprimer cette page.") };
  }
}

export async function reorderProjectStructurePages(projectId: string, pageIds: unknown) {
  await requireAdmin();
  const parsedProjectId = projectStructureIdSchema.safeParse(projectId);
  const parsedIds = projectStructurePageOrderSchema.safeParse(pageIds);
  if (!parsedProjectId.success || parsedProjectId.data === "new" || !parsedIds.success) return { success: false as const, error: "Ordre des pages invalide." };
  try {
    await prisma.$transaction(async (tx) => {
      const structure = await tx.projectPageStructure.findUnique({ where: { projectId: parsedProjectId.data }, select: { id: true } });
      if (!structure) throw new Error("STRUCTURE_NOT_FOUND");
      const current = await tx.projectStructurePage.findMany({ where: { structureId: structure.id }, select: { id: true } });
      const currentIds = new Set(current.map((item) => item.id));
      if (current.length !== parsedIds.data.length || parsedIds.data.some((id) => !currentIds.has(id))) throw new Error("STRUCTURE_PAGE_SET_CHANGED");
      for (const [sortOrder, id] of parsedIds.data.entries()) {
        const result = await tx.projectStructurePage.updateMany({ where: { id, structureId: structure.id }, data: { sortOrder } });
        if (result.count !== 1) throw new Error("STRUCTURE_PAGE_SET_CHANGED");
      }
    }, { isolationLevel: "Serializable" });
    return { success: true as const };
  } catch (error) {
    if (error instanceof Error && error.message === "STRUCTURE_NOT_FOUND") return { success: false as const, error: "Structure introuvable pour ce projet." };
    if (error instanceof Error && error.message === "STRUCTURE_PAGE_SET_CHANGED") return { success: false as const, error: "Les pages ont changé. Actualisez puis réessayez." };
    console.error("Erreur de réorganisation des pages Structure :", error);
    return { success: false as const, error: projectStructureError(error, "Impossible de réordonner les pages.") };
  }
}

const projectCtaIdSchema = z.string().trim().min(1).max(128);
const projectCtaContentSchema = z.object({
  eyebrow: z.string().trim().min(1, "L'eyebrow est requis.").optional(),
  title: z.string().trim().min(1, "Le titre est requis.").optional(),
  titleAccent: z.string().trim().min(1, "L'accent du titre est requis.").optional(),
  description: z.string().trim().min(1, "La description est requise.").optional(),
  primaryLabel: z.string().trim().min(1, "Le libellé du bouton principal est requis.").optional(),
  primaryHref: z.string().trim().max(2000).nullable().optional(),
  secondaryLabel: z.string().trim().min(1, "Le libellé du bouton secondaire est requis.").optional(),
  secondaryHref: z.string().trim().max(2000).nullable().optional(),
});

function projectCtaError(error: unknown, fallback: string) {
  if (isCaseStudySchemaUnavailable(error)) return "Le schéma CTA doit être appliqué avant cette opération.";
  if (error && typeof error === "object") {
    const candidate = error as { code?: string; meta?: { code?: string } };
    if (candidate.code === "P2003" || (candidate.code === "P2010" && candidate.meta?.code === "23503")) {
      return "Cette opération est bloquée car une relation est encore utilisée.";
    }
    if (candidate.code === "P2034") return "Les données ont changé pendant l'opération. Actualisez puis réessayez.";
  }
  return fallback;
}

export async function getProjectCta(projectId: string) {
  await requireAdmin();
  const parsedProjectId = projectCtaIdSchema.safeParse(projectId);
  if (!parsedProjectId.success || parsedProjectId.data === "new") return { success: false as const, error: "Identifiant de projet invalide." };
  try {
    const project = await prisma.project.findUnique({ where: { id: parsedProjectId.data }, select: { id: true } });
    if (!project) return { success: false as const, error: "Projet introuvable." };
    const cta = await prisma.projectCTA.findUnique({ where: { projectId: project.id } });
    return { success: true as const, cta };
  } catch (error) {
    console.error("Erreur de chargement du CTA :", error);
    return { success: false as const, error: projectCtaError(error, "Impossible de charger le CTA.") };
  }
}

export async function saveProjectCta(projectId: string, input: unknown) {
  await requireAdmin();
  const parsedProjectId = projectCtaIdSchema.safeParse(projectId);
  const parsed = projectCtaContentSchema.safeParse(input);
  if (!parsedProjectId.success || parsedProjectId.data === "new") return { success: false as const, error: "Identifiant de projet invalide." };
  if (!parsed.success || Object.keys(parsed.data).length === 0) return { success: false as const, error: parsed.success ? "Aucun champ à enregistrer." : parsed.error.issues[0]?.message ?? "Informations CTA invalides." };
  try {
    const result = await prisma.$transaction(async (tx) => {
      const project = await tx.project.findUnique({ where: { id: parsedProjectId.data }, select: { id: true } });
      if (!project) return null;
      const existing = await tx.projectCTA.findUnique({ where: { projectId: project.id }, select: { id: true } });
      if (existing) {
        await tx.projectCTA.update({ where: { id: existing.id }, data: parsed.data });
        await tx.projectCaseStudySection.updateMany({
          where: { projectId: project.id, key: "CTA", ctaId: null },
          data: { ctaId: existing.id },
        });
        return { id: existing.id, created: false };
      }
      const required = ["eyebrow", "title", "titleAccent", "description", "primaryLabel", "secondaryLabel"] as const;
      for (const field of required) {
        if (parsed.data[field] === undefined) throw new Error("CTA_CONTENT_REQUIRED");
      }
      const created = await tx.projectCTA.create({
        data: {
          projectId: project.id,
          eyebrow: parsed.data.eyebrow as string,
          title: parsed.data.title as string,
          titleAccent: parsed.data.titleAccent as string,
          description: parsed.data.description as string,
          primaryLabel: parsed.data.primaryLabel as string,
          primaryHref: parsed.data.primaryHref ?? null,
          secondaryLabel: parsed.data.secondaryLabel as string,
          secondaryHref: parsed.data.secondaryHref ?? null,
        },
        select: { id: true },
      });
      await tx.projectCaseStudySection.updateMany({
        where: { projectId: project.id, key: "CTA", ctaId: null },
        data: { ctaId: created.id },
      });
      return { id: created.id, created: true };
    });
    if (!result) return { success: false as const, error: "Projet introuvable." };
    return { success: true as const, ...result };
  } catch (error) {
    if (error instanceof Error && error.message === "CTA_CONTENT_REQUIRED") return { success: false as const, error: "Renseignez tous les champs obligatoires pour créer le CTA." };
    console.error("Erreur d'enregistrement du CTA :", error);
    return { success: false as const, error: projectCtaError(error, "Impossible d'enregistrer le CTA.") };
  }
}

export async function deleteProjectCta(projectId: string) {
  await requireAdmin();
  const parsedProjectId = projectCtaIdSchema.safeParse(projectId);
  if (!parsedProjectId.success || parsedProjectId.data === "new") return { success: false as const, error: "Identifiant de projet invalide." };
  try {
    const result = await prisma.$transaction(async (tx) => {
      const project = await tx.project.findUnique({ where: { id: parsedProjectId.data }, select: { id: true } });
      if (!project) return { ok: false as const, error: "Projet introuvable." };
      const existing = await tx.projectCTA.findUnique({ where: { projectId: project.id }, select: { id: true } });
      if (!existing) return { ok: false as const, error: "Aucun CTA à supprimer pour ce projet." };
      // Detach relation explicitly (section.ctaId is also SetNull on delete, but we keep the operation explicit).
      await tx.projectCaseStudySection.updateMany({ where: { projectId: project.id, key: "CTA", ctaId: existing.id }, data: { ctaId: null } });
      await tx.projectCTA.delete({ where: { id: existing.id } });
      return { ok: true as const };
    });
    return result.ok ? { success: true as const } : { success: false as const, error: result.error };
  } catch (error) {
    console.error("Erreur de suppression du CTA :", error);
    return { success: false as const, error: projectCtaError(error, "Impossible de supprimer le CTA.") };
  }
}

const nextProjectIdSchema = z.string().trim().min(1).max(128);

export async function getProjectNextProjectSettings(projectId: string) {
  await requireAdmin();
  const parsedProjectId = nextProjectIdSchema.safeParse(projectId);
  if (!parsedProjectId.success || parsedProjectId.data === "new") return { success: false as const, error: "Identifiant de projet invalide." };
  try {
    const project = await prisma.project.findUnique({
      where: { id: parsedProjectId.data },
      select: {
        id: true,
        title: true,
        slug: true,
        status: true,
        manualNextProjectId: true,
        manualNextProject: { select: { id: true, title: true, slug: true, status: true } },
      },
    });
    if (!project) return { success: false as const, error: "Projet introuvable." };
    const candidates = await prisma.project.findMany({
      where: { id: { not: project.id } },
      orderBy: [{ status: "asc" }, { updatedAt: "desc" }, { title: "asc" }],
      select: { id: true, title: true, slug: true, status: true },
    });
    return {
      success: true as const,
      project: { id: project.id, title: project.title, slug: project.slug, status: project.status },
      manualNextProjectId: project.manualNextProjectId,
      manualNextProject: project.manualNextProject,
      candidates,
    };
  } catch (error) {
    console.error("Erreur de chargement du projet suivant :", error);
    return { success: false as const, error: "Impossible de charger la configuration du projet suivant." };
  }
}

export async function setProjectManualNextProject(projectId: string, nextProjectId: string) {
  await requireAdmin();
  const parsedProjectId = nextProjectIdSchema.safeParse(projectId);
  const parsedNextId = nextProjectIdSchema.safeParse(nextProjectId);
  if (!parsedProjectId.success || parsedProjectId.data === "new" || !parsedNextId.success) return { success: false as const, error: "Identifiant de projet invalide." };
  if (parsedProjectId.data === parsedNextId.data) return { success: false as const, error: "Un projet ne peut pas être son propre projet suivant." };
  try {
    const result = await prisma.$transaction(async (tx) => {
      const project = await tx.project.findUnique({ where: { id: parsedProjectId.data }, select: { id: true } });
      if (!project) return { ok: false as const, error: "Projet introuvable." };
      const target = await tx.project.findUnique({ where: { id: parsedNextId.data }, select: { id: true, title: true } });
      if (!target) return { ok: false as const, error: "Le projet sélectionné est introuvable." };
      await tx.project.update({ where: { id: project.id }, data: { manualNextProjectId: target.id } });
      return { ok: true as const, title: target.title };
    });
    return result.ok ? { success: true as const, title: result.title } : { success: false as const, error: result.error };
  } catch (error) {
    console.error("Erreur de définition du projet suivant :", error);
    return { success: false as const, error: "Impossible d'enregistrer le projet suivant." };
  }
}

export async function clearProjectManualNextProject(projectId: string) {
  await requireAdmin();
  const parsedProjectId = nextProjectIdSchema.safeParse(projectId);
  if (!parsedProjectId.success || parsedProjectId.data === "new") return { success: false as const, error: "Identifiant de projet invalide." };
  try {
    const updated = await prisma.project.updateMany({ where: { id: parsedProjectId.data }, data: { manualNextProjectId: null } });
    if (updated.count !== 1) return { success: false as const, error: "Projet introuvable." };
    return { success: true as const };
  } catch (error) {
    console.error("Erreur de réinitialisation du projet suivant :", error);
    return { success: false as const, error: "Impossible de revenir au mode automatique." };
  }
}
const projectFiguresIdSchema = z.string().trim().min(1).max(128);
const projectFiguresContentSchema = z.object({
  heading: z.string().trim().min(1, "Le titre Figures est requis.").optional(),
});
const projectFigureInputSchema = z.object({
  value: z.string().trim().min(1, "La valeur de l’indicateur est requise."),
  unit: z.string().trim().nullable().optional(),
  label: z.string().trim().min(1, "Le libellé de l’indicateur est requis."),
});
const projectFigureUpdateSchema = projectFigureInputSchema.partial();
const projectFigureOrderSchema = z.array(projectFiguresIdSchema)
  .refine((ids) => new Set(ids).size === ids.length, "La liste d’indicateurs contient des doublons.");

function projectFiguresError(error: unknown, fallback: string) {
  if (isCaseStudySchemaUnavailable(error)) return "Le schéma Figures doit être appliqué avant cette opération.";
  if (error && typeof error === "object") {
    const candidate = error as { code?: string };
    if (candidate.code === "P2034") return "Les données ont changé pendant l’opération. Actualisez puis réessayez.";
    if (candidate.code === "P2003") return "Cette opération est bloquée car un élément est encore référencé.";
  }
  return fallback;
}

export async function getProjectFigures(projectId: string) {
  await requireAdmin();
  const parsedProjectId = projectFiguresIdSchema.safeParse(projectId);
  if (!parsedProjectId.success || parsedProjectId.data === "new") return { success: false as const, error: "Identifiant de projet invalide." };
  try {
    const project = await prisma.project.findUnique({ where: { id: parsedProjectId.data }, select: { id: true } });
    if (!project) return { success: false as const, error: "Projet introuvable." };
    const figures = await prisma.projectFigures.findUnique({
      where: { projectId: project.id },
      include: { items: { orderBy: [{ sortOrder: "asc" }, { id: "asc" }] } },
    });
    return { success: true as const, figures };
  } catch (error) {
    console.error("Erreur de chargement de Figures :", error);
    return { success: false as const, error: projectFiguresError(error, "Impossible de charger Figures.") };
  }
}

export async function saveProjectFigures(projectId: string, input: unknown) {
  await requireAdmin();
  const parsedProjectId = projectFiguresIdSchema.safeParse(projectId);
  const parsed = projectFiguresContentSchema.safeParse(input);
  if (!parsedProjectId.success || parsedProjectId.data === "new") return { success: false as const, error: "Identifiant de projet invalide." };
  if (!parsed.success || Object.keys(parsed.data).length === 0) return { success: false as const, error: parsed.success ? "Aucun champ à enregistrer." : parsed.error.issues[0]?.message ?? "Informations Figures invalides." };
  try {
    const result = await prisma.$transaction(async (tx) => {
      const project = await tx.project.findUnique({ where: { id: parsedProjectId.data }, select: { id: true } });
      if (!project) return null;
      const existing = await tx.projectFigures.findUnique({ where: { projectId: project.id }, select: { id: true } });
      if (existing) {
        await tx.projectFigures.update({ where: { id: existing.id }, data: parsed.data });
        await tx.projectCaseStudySection.updateMany({ where: { projectId: project.id, key: "FIGURES", figuresId: null }, data: { figuresId: existing.id } });
        return { id: existing.id, created: false };
      }
      if (parsed.data.heading === undefined) throw new Error("FIGURES_HEADING_REQUIRED");
      const created = await tx.projectFigures.create({ data: { projectId: project.id, heading: parsed.data.heading }, select: { id: true } });
      // Attach only the content relation; leave centralized visibility and ordering untouched.
      await tx.projectCaseStudySection.updateMany({ where: { projectId: project.id, key: "FIGURES", figuresId: null }, data: { figuresId: created.id } });
      return { id: created.id, created: true };
    });
    if (!result) return { success: false as const, error: "Projet introuvable." };
    return { success: true as const, ...result };
  } catch (error) {
    if (error instanceof Error && error.message === "FIGURES_HEADING_REQUIRED") return { success: false as const, error: "Renseignez le titre pour créer Figures." };
    console.error("Erreur d’enregistrement de Figures :", error);
    return { success: false as const, error: projectFiguresError(error, "Impossible d’enregistrer Figures.") };
  }
}

export async function createProjectFigure(projectId: string, input: unknown) {
  await requireAdmin();
  const parsedProjectId = projectFiguresIdSchema.safeParse(projectId);
  const parsed = projectFigureInputSchema.safeParse(input);
  if (!parsedProjectId.success || parsedProjectId.data === "new") return { success: false as const, error: "Identifiant de projet invalide." };
  if (!parsed.success) return { success: false as const, error: parsed.error.issues[0]?.message ?? "Indicateur invalide." };
  try {
    const item = await prisma.$transaction(async (tx) => {
      const figures = await tx.projectFigures.findUnique({ where: { projectId: parsedProjectId.data }, select: { id: true } });
      if (!figures) return null;
      const maximum = await tx.projectFigure.aggregate({ where: { figuresId: figures.id }, _max: { sortOrder: true } });
      return tx.projectFigure.create({ data: { ...parsed.data, figuresId: figures.id, sortOrder: (maximum._max.sortOrder ?? -1) + 1 } });
    }, { isolationLevel: "Serializable" });
    return item ? { success: true as const, item } : { success: false as const, error: "Créez d’abord Figures pour ce projet." };
  } catch (error) {
    console.error("Erreur de création d’un indicateur :", error);
    return { success: false as const, error: projectFiguresError(error, "Impossible d’ajouter cet indicateur.") };
  }
}

export async function updateProjectFigure(projectId: string, figureId: string, input: unknown) {
  await requireAdmin();
  const parsedProjectId = projectFiguresIdSchema.safeParse(projectId);
  const parsedFigureId = projectFiguresIdSchema.safeParse(figureId);
  const parsed = projectFigureUpdateSchema.safeParse(input);
  if (!parsedProjectId.success || parsedProjectId.data === "new" || !parsedFigureId.success) return { success: false as const, error: "Identifiant de projet ou d’indicateur invalide." };
  if (!parsed.success || Object.keys(parsed.data).length === 0) return { success: false as const, error: parsed.success ? "Aucun champ à mettre à jour." : parsed.error.issues[0]?.message ?? "Indicateur invalide." };
  try {
    const figures = await txFiguresForProject(projectId);
    if (!figures) return { success: false as const, error: "Figures introuvable pour ce projet." };
    const result = await prisma.projectFigure.updateMany({ where: { id: parsedFigureId.data, figuresId: figures.id }, data: parsed.data });
    return result.count === 1 ? { success: true as const } : { success: false as const, error: "Indicateur introuvable dans Figures pour ce projet." };
  } catch (error) {
    console.error("Erreur de mise à jour d’un indicateur :", error);
    return { success: false as const, error: projectFiguresError(error, "Impossible d’enregistrer cet indicateur.") };
  }
}

async function txFiguresForProject(projectId: string) {
  return prisma.projectFigures.findUnique({ where: { projectId }, select: { id: true } });
}

export async function deleteProjectFigure(projectId: string, figureId: string) {
  await requireAdmin();
  const parsedProjectId = projectFiguresIdSchema.safeParse(projectId);
  const parsedFigureId = projectFiguresIdSchema.safeParse(figureId);
  if (!parsedProjectId.success || parsedProjectId.data === "new" || !parsedFigureId.success) return { success: false as const, error: "Identifiant de projet ou d’indicateur invalide." };
  try {
    const figures = await txFiguresForProject(parsedProjectId.data);
    if (!figures) return { success: false as const, error: "Figures introuvable pour ce projet." };
    const result = await prisma.projectFigure.deleteMany({ where: { id: parsedFigureId.data, figuresId: figures.id } });
    return result.count === 1 ? { success: true as const } : { success: false as const, error: "Indicateur introuvable dans Figures pour ce projet." };
  } catch (error) {
    console.error("Erreur de suppression d’un indicateur :", error);
    return { success: false as const, error: projectFiguresError(error, "Impossible de supprimer cet indicateur.") };
  }
}

export async function reorderProjectFigures(projectId: string, figureIds: unknown) {
  await requireAdmin();
  const parsedProjectId = projectFiguresIdSchema.safeParse(projectId);
  const parsedIds = projectFigureOrderSchema.safeParse(figureIds);
  if (!parsedProjectId.success || parsedProjectId.data === "new" || !parsedIds.success) return { success: false as const, error: "Ordre des indicateurs invalide." };
  try {
    await prisma.$transaction(async (tx) => {
      const figures = await tx.projectFigures.findUnique({ where: { projectId: parsedProjectId.data }, select: { id: true } });
      if (!figures) throw new Error("FIGURES_NOT_FOUND");
      const current = await tx.projectFigure.findMany({ where: { figuresId: figures.id }, select: { id: true } });
      const currentIds = new Set(current.map((item) => item.id));
      if (current.length !== parsedIds.data.length || parsedIds.data.some((id) => !currentIds.has(id))) throw new Error("FIGURE_SET_CHANGED");
      for (const [sortOrder, id] of parsedIds.data.entries()) {
        const result = await tx.projectFigure.updateMany({ where: { id, figuresId: figures.id }, data: { sortOrder } });
        if (result.count !== 1) throw new Error("FIGURE_SET_CHANGED");
      }
    }, { isolationLevel: "Serializable" });
    return { success: true as const };
  } catch (error) {
    if (error instanceof Error && error.message === "FIGURES_NOT_FOUND") return { success: false as const, error: "Figures introuvable pour ce projet." };
    if (error instanceof Error && error.message === "FIGURE_SET_CHANGED") return { success: false as const, error: "Les indicateurs ont changé. Actualisez puis réessayez." };
    console.error("Erreur de réorganisation des indicateurs :", error);
    return { success: false as const, error: projectFiguresError(error, "Impossible de réordonner les indicateurs.") };
  }
}

const projectResultIdSchema = z.string().trim().min(1).max(128);
const projectResultInputSchema = z.object({ content: z.string().trim().min(1, "Le résultat est requis.") });
const projectResultUpdateSchema = projectResultInputSchema.partial();
const projectResultOrderSchema = z.array(projectResultIdSchema)
  .refine((ids) => new Set(ids).size === ids.length, "La liste de résultats contient des doublons.");

function projectResultsError(error: unknown, fallback: string) {
  if (isCaseStudySchemaUnavailable(error)) return "Le schéma Results doit être appliqué avant cette opération.";
  if (error && typeof error === "object") {
    const candidate = error as { code?: string };
    if (candidate.code === "P2034") return "Les résultats ont changé pendant l’opération. Actualisez puis réessayez.";
    if (candidate.code === "P2003") return "Cette opération est bloquée car un élément est encore référencé.";
  }
  return fallback;
}

export async function getProjectResults(projectId: string) {
  await requireAdmin();
  const parsedProjectId = projectResultIdSchema.safeParse(projectId);
  if (!parsedProjectId.success || parsedProjectId.data === "new") return { success: false as const, error: "Identifiant de projet invalide." };
  try {
    const project = await prisma.project.findUnique({ where: { id: parsedProjectId.data }, select: { id: true } });
    if (!project) return { success: false as const, error: "Projet introuvable." };
    const results = await prisma.projectResult.findMany({
      where: { projectId: project.id },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      select: { id: true, content: true, sortOrder: true },
    });
    return { success: true as const, results };
  } catch (error) {
    console.error("Erreur de chargement des résultats :", error);
    return { success: false as const, error: projectResultsError(error, "Impossible de charger les résultats.") };
  }
}

export async function createProjectResult(projectId: string, input: unknown) {
  await requireAdmin();
  const parsedProjectId = projectResultIdSchema.safeParse(projectId);
  const parsed = projectResultInputSchema.safeParse(input);
  if (!parsedProjectId.success || parsedProjectId.data === "new") return { success: false as const, error: "Identifiant de projet invalide." };
  if (!parsed.success) return { success: false as const, error: parsed.error.issues[0]?.message ?? "Résultat invalide." };
  try {
    const result = await prisma.$transaction(async (tx) => {
      const project = await tx.project.findUnique({ where: { id: parsedProjectId.data }, select: { id: true } });
      if (!project) return null;
      const maximum = await tx.projectResult.aggregate({ where: { projectId: project.id }, _max: { sortOrder: true } });
      return tx.projectResult.create({ data: { projectId: project.id, content: parsed.data.content, sortOrder: (maximum._max.sortOrder ?? -1) + 1 }, select: { id: true, content: true, sortOrder: true } });
    }, { isolationLevel: "Serializable" });
    return result ? { success: true as const, result } : { success: false as const, error: "Projet introuvable." };
  } catch (error) {
    console.error("Erreur de création d’un résultat :", error);
    return { success: false as const, error: projectResultsError(error, "Impossible d’ajouter ce résultat.") };
  }
}

export async function updateProjectResult(projectId: string, resultId: string, input: unknown) {
  await requireAdmin();
  const parsedProjectId = projectResultIdSchema.safeParse(projectId);
  const parsedResultId = projectResultIdSchema.safeParse(resultId);
  const parsed = projectResultUpdateSchema.safeParse(input);
  if (!parsedProjectId.success || parsedProjectId.data === "new" || !parsedResultId.success) return { success: false as const, error: "Identifiant de projet ou de résultat invalide." };
  if (!parsed.success || Object.keys(parsed.data).length === 0) return { success: false as const, error: parsed.success ? "Aucun champ à mettre à jour." : parsed.error.issues[0]?.message ?? "Résultat invalide." };
  try {
    const updated = await prisma.projectResult.updateMany({ where: { id: parsedResultId.data, projectId: parsedProjectId.data }, data: parsed.data });
    return updated.count === 1 ? { success: true as const } : { success: false as const, error: "Résultat introuvable dans ce projet." };
  } catch (error) {
    console.error("Erreur de mise à jour d’un résultat :", error);
    return { success: false as const, error: projectResultsError(error, "Impossible d’enregistrer ce résultat.") };
  }
}

export async function deleteProjectResult(projectId: string, resultId: string) {
  await requireAdmin();
  const parsedProjectId = projectResultIdSchema.safeParse(projectId);
  const parsedResultId = projectResultIdSchema.safeParse(resultId);
  if (!parsedProjectId.success || parsedProjectId.data === "new" || !parsedResultId.success) return { success: false as const, error: "Identifiant de projet ou de résultat invalide." };
  try {
    const deleted = await prisma.projectResult.deleteMany({ where: { id: parsedResultId.data, projectId: parsedProjectId.data } });
    return deleted.count === 1 ? { success: true as const } : { success: false as const, error: "Résultat introuvable dans ce projet." };
  } catch (error) {
    console.error("Erreur de suppression d’un résultat :", error);
    return { success: false as const, error: projectResultsError(error, "Impossible de supprimer ce résultat.") };
  }
}

export async function reorderProjectResults(projectId: string, resultIds: unknown) {
  await requireAdmin();
  const parsedProjectId = projectResultIdSchema.safeParse(projectId);
  const parsedIds = projectResultOrderSchema.safeParse(resultIds);
  if (!parsedProjectId.success || parsedProjectId.data === "new" || !parsedIds.success) return { success: false as const, error: "Ordre des résultats invalide." };
  try {
    await prisma.$transaction(async (tx) => {
      const project = await tx.project.findUnique({ where: { id: parsedProjectId.data }, select: { id: true } });
      if (!project) throw new Error("RESULTS_PROJECT_NOT_FOUND");
      const current = await tx.projectResult.findMany({ where: { projectId: project.id }, select: { id: true } });
      const currentIds = new Set(current.map((item) => item.id));
      if (current.length !== parsedIds.data.length || parsedIds.data.some((id) => !currentIds.has(id))) throw new Error("RESULT_SET_CHANGED");
      for (const [sortOrder, id] of parsedIds.data.entries()) {
        const result = await tx.projectResult.updateMany({ where: { id, projectId: project.id }, data: { sortOrder } });
        if (result.count !== 1) throw new Error("RESULT_SET_CHANGED");
      }
    }, { isolationLevel: "Serializable" });
    return { success: true as const };
  } catch (error) {
    if (error instanceof Error && error.message === "RESULTS_PROJECT_NOT_FOUND") return { success: false as const, error: "Projet introuvable." };
    if (error instanceof Error && error.message === "RESULT_SET_CHANGED") return { success: false as const, error: "Les résultats ont changé. Actualisez puis réessayez." };
    console.error("Erreur de réorganisation des résultats :", error);
    return { success: false as const, error: projectResultsError(error, "Impossible de réordonner les résultats.") };
  }
}

function normalizeProjectMediaUrl(value: string) {
  const trimmed = value.trim();
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return trimmed;
  // URL preserves the path/query/fragment while normalizing scheme, host and default port.
  return new URL(trimmed).toString();
}

function sameProjectMediaUrl(left: string, right: string) {
  try { return normalizeProjectMediaUrl(left) === normalizeProjectMediaUrl(right); }
  catch { return left.trim() === right.trim(); }
}

export async function getProjectMedia(projectId: string) {
  await requireAdmin();
  const projectIdResult = projectMediaIdSchema.safeParse(projectId);
  if (!projectIdResult.success || projectIdResult.data === "new") return { success: false as const, error: "Projet introuvable." };
  try {
    const [projectRows, sectionRows, mediaRows] = await Promise.all([
      prisma.$queryRaw<Array<{ coverMediaId: string | null }>>`SELECT "coverMediaId" FROM "Project" WHERE "id" = ${projectId}`,
      prisma.$queryRaw<Array<{ mainVisualMediaId: string | null }>>`SELECT "mainVisualMediaId" FROM "ProjectCaseStudySection" WHERE "projectId" = ${projectId} AND "key" = 'MAIN_VISUAL'::"ProjectCaseStudySectionKey"`,
      prisma.$queryRaw<ProjectMediaRow[]>`
        SELECT m."id", m."url", m."alt", m."title", m."width", m."height", m."createdAt", m."updatedAt",
          EXISTS (SELECT 1 FROM "Project" p WHERE p."id" = ${projectId} AND p."coverMediaId" = m."id") AS "inCover",
          EXISTS (SELECT 1 FROM "ProjectCaseStudySection" s WHERE s."projectId" = ${projectId} AND s."mainVisualMediaId" = m."id") AS "inMainVisual",
          EXISTS (SELECT 1 FROM "ProjectImage" i WHERE i."projectId" = ${projectId} AND (i."mediaId" = m."id" OR i."url" = m."url")) AS "inGallery",
          EXISTS (SELECT 1 FROM "ProjectDecisionMedia" dm JOIN "ProjectDecision" d ON d."id" = dm."decisionId" WHERE d."projectId" = ${projectId} AND dm."mediaId" = m."id") AS "inDecisions"
        FROM "ProjectMedia" m WHERE m."projectId" = ${projectId}
        ORDER BY m."updatedAt" DESC, m."id" ASC
      `,
    ]);
    if (!projectRows.length) return { success: false as const, error: "Projet introuvable." };
    return {
      success: true as const,
      items: mediaRows.map((item) => ({ ...item, usage: mediaUsageLabels(item), deletable: !item.inCover && !item.inMainVisual && !item.inGallery && !item.inDecisions })),
      coverMediaId: projectRows[0].coverMediaId,
      mainVisualMediaId: sectionRows[0]?.mainVisualMediaId ?? null,
    };
  } catch (error) {
    console.error("Erreur de lecture du référentiel média:", error);
    return { success: false as const, error: projectMediaError(error, "Impossible de charger les médias du projet.") };
  }
}

export async function createOrReuseProjectMedia(projectId: string, input: unknown) {
  await requireAdmin();
  const projectIdResult = projectMediaIdSchema.safeParse(projectId);
  const parsed = projectMediaInputSchema.safeParse(input);
  if (!projectIdResult.success || projectIdResult.data === "new") return { success: false as const, error: "Projet introuvable." };
  if (!parsed.success) return { success: false as const, error: parsed.error.issues[0]?.message ?? "Média invalide." };
  try {
    const item = await prisma.$transaction(async (tx) => {
      const projects = await tx.$queryRaw<Array<{ id: string }>>`SELECT "id" FROM "Project" WHERE "id" = ${projectId} FOR UPDATE`;
      if (!projects.length) return null;
      const allItems = await tx.$queryRaw<Array<{ id: string; url: string; alt: string | null; title: string | null; width: number | null; height: number | null }>>`SELECT "id", "url", "alt", "title", "width", "height" FROM "ProjectMedia" WHERE "projectId" = ${projectId} ORDER BY "createdAt" ASC, "id" ASC`;
      const match = allItems.find((candidate) => sameProjectMediaUrl(candidate.url, parsed.data.url));
      if (match) {
        const enriched = await tx.$queryRaw<typeof allItems>`UPDATE "ProjectMedia" SET
          "alt" = COALESCE("alt", ${parsed.data.alt ?? null}),
          "title" = COALESCE("title", ${parsed.data.title ?? null}),
          "width" = COALESCE("width", ${parsed.data.width ?? null}),
          "height" = COALESCE("height", ${parsed.data.height ?? null}), "updatedAt" = NOW()
          WHERE "id" = ${match.id} RETURNING "id", "url", "alt", "title", "width", "height"`;
        return enriched[0] ?? match;
      }
      const normalizedUrl = normalizeProjectMediaUrl(parsed.data.url);
      const rows = await tx.$queryRaw<Array<{ id: string; url: string; alt: string | null; title: string | null; width: number | null; height: number | null }>>`
        INSERT INTO "ProjectMedia" ("id", "projectId", "url", "alt", "title", "width", "height", "createdAt", "updatedAt")
        VALUES (${randomUUID()}, ${projectId}, ${normalizedUrl}, ${parsed.data.alt ?? null}, ${parsed.data.title ?? null}, ${parsed.data.width ?? null}, ${parsed.data.height ?? null}, NOW(), NOW())
        ON CONFLICT ("projectId", "url") DO UPDATE SET "updatedAt" = NOW()
        RETURNING "id", "url", "alt", "title", "width", "height"
      `;
      return rows[0] ?? null;
    });
    if (!item) return { success: false as const, error: "Projet introuvable." };
    return { success: true as const, item };
  } catch (error) {
    console.error("Erreur de création du média:", error);
    return { success: false as const, error: projectMediaError(error, "Impossible d'enregistrer ce média.") };
  }
}

export async function updateProjectMedia(projectId: string, mediaId: string, input: unknown) {
  await requireAdmin();
  const projectIdResult = projectMediaIdSchema.safeParse(projectId);
  const mediaIdResult = projectMediaIdSchema.safeParse(mediaId);
  const parsed = projectMediaUpdateSchema.safeParse(input);
  if (!projectIdResult.success || !mediaIdResult.success) return { success: false as const, error: "Identifiants invalides." };
  if (!parsed.success) return { success: false as const, error: parsed.error.issues[0]?.message ?? "Média invalide." };
  if (Object.keys(parsed.data).length === 0) return { success: false as const, error: "Aucune modification à enregistrer." };
  try {
    await prisma.$transaction(async (tx) => {
      const currentRows = await tx.$queryRaw<Array<{ url: string }>>`SELECT "url" FROM "ProjectMedia" WHERE "id" = ${mediaId} AND "projectId" = ${projectId} FOR UPDATE`;
      if (!currentRows.length) throw new Error("MEDIA_NOT_FOUND");
      const nextUrl = parsed.data.url === undefined ? currentRows[0].url : normalizeProjectMediaUrl(parsed.data.url);
      const hasAlt = Object.prototype.hasOwnProperty.call(parsed.data, "alt");
      const hasTitle = Object.prototype.hasOwnProperty.call(parsed.data, "title");
      const hasWidth = Object.prototype.hasOwnProperty.call(parsed.data, "width");
      const hasHeight = Object.prototype.hasOwnProperty.call(parsed.data, "height");
      const rows = await tx.$queryRaw<Array<{ id: string }>>`
        UPDATE "ProjectMedia" SET "url" = ${nextUrl},
          "alt" = CASE WHEN ${hasAlt} THEN ${parsed.data.alt ?? null} ELSE "alt" END,
          "title" = CASE WHEN ${hasTitle} THEN ${parsed.data.title ?? null} ELSE "title" END,
          "width" = CASE WHEN ${hasWidth} THEN ${parsed.data.width ?? null} ELSE "width" END,
          "height" = CASE WHEN ${hasHeight} THEN ${parsed.data.height ?? null} ELSE "height" END,
          "updatedAt" = NOW()
        WHERE "id" = ${mediaId} AND "projectId" = ${projectId} RETURNING "id"
      `;
      if (!rows.length) throw new Error("MEDIA_NOT_FOUND");
      await tx.$executeRaw`
        UPDATE "ProjectImage" SET "url" = ${nextUrl},
          "alt" = CASE WHEN ${hasAlt} THEN ${parsed.data.alt ?? null} ELSE "alt" END,
          "title" = CASE WHEN ${hasTitle} THEN ${parsed.data.title ?? null} ELSE "title" END,
          "width" = CASE WHEN ${hasWidth} THEN ${parsed.data.width ?? null} ELSE "width" END,
          "height" = CASE WHEN ${hasHeight} THEN ${parsed.data.height ?? null} ELSE "height" END
        WHERE "projectId" = ${projectId} AND "mediaId" = ${mediaId}
      `;
    });
    return { success: true as const };
  } catch (error) {
    if (error instanceof Error && error.message === "MEDIA_NOT_FOUND") return { success: false as const, error: "Média introuvable dans ce projet." };
    if (isDatabaseUniqueViolation(error)) return { success: false as const, error: "Un média de ce projet utilise déjà cette URL." };
    console.error("Erreur de mise à jour du média:", error);
    return { success: false as const, error: projectMediaError(error, "Impossible de mettre à jour ce média.") };
  }
}

export async function setProjectMediaPlacement(projectId: string, placement: "cover" | "mainVisual", mediaId: string | null) {
  await requireAdmin();
  const projectIdResult = projectMediaIdSchema.safeParse(projectId);
  const mediaIdResult = mediaId === null ? null : projectMediaIdSchema.safeParse(mediaId);
  const placementResult = projectMediaPlacementSchema.safeParse(placement);
  if (!projectIdResult.success || projectIdResult.data === "new") return { success: false as const, error: "Projet introuvable." };
  if (!placementResult.success || (mediaIdResult && !mediaIdResult.success)) return { success: false as const, error: "Emplacement ou média invalide." };
  try {
    return await prisma.$transaction(async (tx) => {
      const projectRows = await tx.$queryRaw<Array<{ id: string }>>`SELECT "id" FROM "Project" WHERE "id" = ${projectId} FOR UPDATE`;
      if (!projectRows.length) return { success: false as const, error: "Projet introuvable." };
      if (mediaId) {
        const mediaRows = await tx.$queryRaw<Array<{ id: string }>>`SELECT "id" FROM "ProjectMedia" WHERE "id" = ${mediaId} AND "projectId" = ${projectId}`;
        if (!mediaRows.length) return { success: false as const, error: "Ce média n'appartient pas à ce projet." };
      }
      if (placement === "cover") {
        const updated = await tx.$queryRaw<Array<{ id: string }>>`UPDATE "Project" SET "coverMediaId" = ${mediaId}, "updatedAt" = NOW() WHERE "id" = ${projectId} RETURNING "id"`;
        return updated.length ? { success: true as const } : { success: false as const, error: "Projet introuvable." };
      }
      if (mediaId) {
        await tx.$executeRaw`
          INSERT INTO "ProjectCaseStudySection" ("id", "projectId", "key", "visible", "sortOrder", "mainVisualMediaId", "createdAt", "updatedAt")
          VALUES (${randomUUID()}, ${projectId}, 'MAIN_VISUAL'::"ProjectCaseStudySectionKey", TRUE, 1, ${mediaId}, NOW(), NOW())
          ON CONFLICT ("projectId", "key") DO UPDATE SET "mainVisualMediaId" = EXCLUDED."mainVisualMediaId", "updatedAt" = NOW()
        `;
      } else {
        await tx.$executeRaw`UPDATE "ProjectCaseStudySection" SET "mainVisualMediaId" = NULL, "updatedAt" = NOW() WHERE "projectId" = ${projectId} AND "key" = 'MAIN_VISUAL'::"ProjectCaseStudySectionKey"`;
      }
      return { success: true as const };
    });
  } catch (error) {
    console.error("Erreur de sélection du média:", error);
    return { success: false as const, error: projectMediaError(error, "Impossible d'affecter ce média à cet emplacement.") };
  }
}

export async function deleteUnusedProjectMedia(projectId: string, mediaId: string) {
  await requireAdmin();
  const projectIdResult = projectMediaIdSchema.safeParse(projectId);
  const mediaIdResult = projectMediaIdSchema.safeParse(mediaId);
  if (!projectIdResult.success || !mediaIdResult.success) return { success: false as const, error: "Identifiants invalides." };
  try {
    return await prisma.$transaction(async (tx) => {
      const locked = await tx.$queryRaw<Array<{ id: string; url: string }>>`SELECT "id", "url" FROM "ProjectMedia" WHERE "id" = ${mediaId} AND "projectId" = ${projectId} FOR UPDATE`;
      if (!locked.length) return { success: false as const, error: "Média introuvable dans ce projet." };
      const usage = await tx.$queryRaw<Array<{ location: string }>>`
        SELECT 'Couverture du projet' AS "location" FROM "Project" WHERE "coverMediaId" = ${mediaId}
        UNION ALL SELECT 'Visuel principal' FROM "ProjectCaseStudySection" WHERE "mainVisualMediaId" = ${mediaId}
        UNION ALL SELECT 'Décision de conception' FROM "ProjectDecisionMedia" WHERE "mediaId" = ${mediaId}
      `;
      const galleryRows = await tx.$queryRaw<Array<{ url: string; mediaId: string | null }>>`SELECT "url", "mediaId" FROM "ProjectImage" WHERE "projectId" = ${projectId}`;
      const usedInGallery = galleryRows.some((image) => image.mediaId === mediaId || sameProjectMediaUrl(image.url, locked[0].url));
      if (usedInGallery || usage.length) {
        const locations = [...usage.map((item) => item.location), ...(usedInGallery ? ["Galerie"] : [])];
        return { success: false as const, error: `Média encore utilisé : ${[...new Set(locations)].join(", ")}.` };
      }
      const deleted = await tx.$queryRaw<Array<{ id: string }>>`DELETE FROM "ProjectMedia" WHERE "id" = ${mediaId} AND "projectId" = ${projectId} RETURNING "id"`;
      return deleted.length ? { success: true as const } : { success: false as const, error: "Média introuvable dans ce projet." };
    });
  } catch (error) {
    console.error("Erreur de suppression du média:", error);
    return { success: false as const, error: projectMediaError(error, "Suppression refusée. Le média est peut-être toujours référencé.") };
  }
}

export async function synchronizeProjectGalleryMedia(projectId: string) {
  await requireAdmin();
  const projectIdResult = projectMediaIdSchema.safeParse(projectId);
  if (!projectIdResult.success || projectIdResult.data === "new") return { success: false as const, error: "Projet introuvable." };
  try {
    return await prisma.$transaction(async (tx) => {
      const projectRows = await tx.$queryRaw<Array<{ id: string }>>`SELECT "id" FROM "Project" WHERE "id" = ${projectId} FOR UPDATE`;
      if (!projectRows.length) return { success: false as const, error: "Projet introuvable." };
      const images = await tx.$queryRaw<Array<{ id: string; url: string; alt: string | null; title: string | null; width: number | null; height: number | null }>>`SELECT "id", "url", "alt", "title", "width", "height" FROM "ProjectImage" WHERE "projectId" = ${projectId} ORDER BY "sortOrder" ASC, "id" ASC`;
      const existingMedia = await tx.$queryRaw<Array<{ id: string; url: string }>>`SELECT "id", "url" FROM "ProjectMedia" WHERE "projectId" = ${projectId} ORDER BY "createdAt" ASC, "id" ASC`;
      for (const image of images) {
        const normalizedUrl = normalizeProjectMediaUrl(image.url);
        const matching = existingMedia.find((candidate) => sameProjectMediaUrl(candidate.url, normalizedUrl));
        const media = matching ? await tx.$queryRaw<Array<{ id: string }>>`UPDATE "ProjectMedia" SET
          "alt" = COALESCE("alt", ${image.alt}), "title" = COALESCE("title", ${image.title}),
          "width" = COALESCE("width", ${image.width}), "height" = COALESCE("height", ${image.height}), "updatedAt" = NOW()
          WHERE "id" = ${matching.id} RETURNING "id"` : await tx.$queryRaw<Array<{ id: string }>>`
          INSERT INTO "ProjectMedia" ("id", "projectId", "url", "alt", "title", "width", "height", "createdAt", "updatedAt")
          VALUES (${randomUUID()}, ${projectId}, ${normalizedUrl}, ${image.alt}, ${image.title}, ${image.width}, ${image.height}, NOW(), NOW())
          ON CONFLICT ("projectId", "url") DO UPDATE SET
            "updatedAt" = NOW() RETURNING "id"
        `;
        if (!media.length) throw new Error("Media upsert returned no row");
        if (!matching) existingMedia.push({ id: media[0].id, url: normalizedUrl });
        const linked = await tx.$queryRaw<Array<{ id: string }>>`UPDATE "ProjectImage" SET "mediaId" = ${media[0].id} WHERE "id" = ${image.id} AND "projectId" = ${projectId} RETURNING "id"`;
        if (!linked.length) throw new Error("Gallery association disappeared during synchronization");
      }
      return { success: true as const, count: images.length };
    });
  } catch (error) {
    console.error("Erreur de synchronisation de la galerie:", error);
    return { success: false as const, error: projectMediaError(error, "La galerie est enregistrée, mais son rattachement au référentiel média a échoué.") };
  }
}

export async function getProjectEditorialData(projectId: string) {
  await requireAdmin();
  if (!projectId) return { success: false as const, error: "Identifiant de projet invalide." };
  try {
    const [projectRows, storyRows, sectionRows] = await Promise.all([
      prisma.$queryRaw<Array<{ audience: string | null; seoTitle: string | null; seoDescription: string | null; seoImage: string | null }>>`
        SELECT "audience", "seoTitle", "seoDescription", "seoImage" FROM "Project" WHERE "id" = ${projectId}
      `,
      prisma.$queryRaw<Array<{ story: string | null }>>`
        SELECT "story" FROM "ProjectOverview" WHERE "projectId" = ${projectId}
      `,
      prisma.$queryRaw<Array<{ key: string; visible: boolean; sortOrder: number }>>`
        SELECT "key"::text AS "key", "visible", "sortOrder" FROM "ProjectCaseStudySection" WHERE "projectId" = ${projectId} ORDER BY "sortOrder" ASC, "key" ASC
      `,
    ]);
    return { success: true as const, schemaReady: true, fields: projectRows[0] ?? null, story: storyRows[0]?.story ?? "", sections: sectionRows };
  } catch (error) {
    if (isCaseStudySchemaUnavailable(error)) {
      return { success: true as const, schemaReady: false, fields: null, story: "", sections: [] };
    }
    console.error("Erreur de lecture éditoriale du projet :", error);
    return { success: false as const, error: "Impossible de charger les fondations éditoriales." };
  }
}

export async function saveProjectGeneralEditorial(projectId: string, input: unknown) {
  await requireAdmin();
  const parsed = z.object({
    audience: z.string().trim().max(500).nullable().optional(),
    seoTitle: z.string().trim().max(300).nullable().optional(),
    seoDescription: z.string().trim().max(1000).nullable().optional(),
    seoImage: z.string().trim().max(2000).nullable().optional(),
  }).safeParse(input);
  if (!projectId || !parsed.success) {
    return { success: false as const, error: parsed.success ? "Identifiant de projet invalide." : parsed.error.issues[0]?.message ?? "Métadonnées invalides." };
  }
  try {
    const rows = await prisma.$queryRaw<Array<{ id: string }>>`
      UPDATE "Project" SET
        "audience" = CASE WHEN ${parsed.data.audience !== undefined} THEN ${parsed.data.audience?.trim() || null} ELSE "audience" END,
        "seoTitle" = CASE WHEN ${parsed.data.seoTitle !== undefined} THEN ${parsed.data.seoTitle?.trim() || null} ELSE "seoTitle" END,
        "seoDescription" = CASE WHEN ${parsed.data.seoDescription !== undefined} THEN ${parsed.data.seoDescription?.trim() || null} ELSE "seoDescription" END,
        "seoImage" = CASE WHEN ${parsed.data.seoImage !== undefined} THEN ${parsed.data.seoImage?.trim() || null} ELSE "seoImage" END,
        "updatedAt" = NOW()
      WHERE "id" = ${projectId}
      RETURNING "id"
    `;
    if (!rows.length) return { success: false as const, error: "Projet introuvable." };
    return { success: true as const };
  } catch (error) {
    if (isCaseStudySchemaUnavailable(error)) {
      return { success: false as const, error: "Le schéma Case Study doit être migré avant l’enregistrement des champs SEO et Audience." };
    }
    console.error("Erreur d’enregistrement des champs SEO :", error);
    return { success: false as const, error: "Impossible d’enregistrer les champs SEO." };
  }
}

export async function saveProjectSectionSettings(projectId: string, input: unknown) {
  await requireAdmin();
  const parsed = sectionConfigurationSchema.safeParse(input);
  if (!projectId || !parsed.success) {
    return { success: false as const, error: parsed.success ? "Identifiant de projet invalide." : "La configuration des sections est invalide." };
  }
  try {
    await prisma.$transaction(async (tx) => {
      const project = await tx.$queryRaw<Array<{ id: string }>>`SELECT "id" FROM "Project" WHERE "id" = ${projectId} FOR UPDATE`;
      if (!project.length) throw new Error("PROJECT_NOT_FOUND");
      for (const [sortOrder, section] of parsed.data.entries()) {
        await tx.$executeRaw`
          INSERT INTO "ProjectCaseStudySection" ("id", "projectId", "key", "visible", "sortOrder", "overviewId", "createdAt", "updatedAt")
          VALUES (${randomUUID()}, ${projectId}, ${section.key}::"ProjectCaseStudySectionKey", ${section.visible}, ${sortOrder}, CASE WHEN ${section.key === "STORY"} THEN (SELECT "id" FROM "ProjectOverview" WHERE "projectId" = ${projectId}) ELSE NULL END, NOW(), NOW())
          ON CONFLICT ("projectId", "key") DO UPDATE SET "visible" = EXCLUDED."visible", "sortOrder" = EXCLUDED."sortOrder", "updatedAt" = NOW(), "overviewId" = CASE WHEN EXCLUDED."key" = 'STORY'::"ProjectCaseStudySectionKey" THEN COALESCE(EXCLUDED."overviewId", "ProjectCaseStudySection"."overviewId") ELSE "ProjectCaseStudySection"."overviewId" END
        `;
      }
    });
    return { success: true as const };
  } catch (error) {
    if (error instanceof Error && error.message === "PROJECT_NOT_FOUND") return { success: false as const, error: "Projet introuvable." };
    if (isCaseStudySchemaUnavailable(error)) {
      return { success: false as const, error: "Le schéma Case Study doit être migré avant l’enregistrement des sections." };
    }
    console.error("Erreur de sauvegarde des sections :", error);
    return { success: false as const, error: "Impossible d’enregistrer les sections." };
  }
}

export async function initializeProjectSectionSettings(projectId: string) {
  await requireAdmin();
  if (!projectId) return { success: false as const, error: "Identifiant de projet invalide." };
  try {
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      include: { overview: true, images: true, approach: true, results: true },
    });
    if (!project) return { success: false as const, error: "Projet introuvable." };
    const defaults: Record<(typeof CASE_STUDY_SECTION_KEYS)[number], boolean> = {
      HERO: true,
      // A legacy URL or a cover placement is not a Main Visual association.
      // An existing section's explicit visibility is preserved below.
      MAIN_VISUAL: false,
      GALLERY: project.images.length > 0,
      STORY: Boolean(project.overview?.context || project.overview?.challenge || project.overview?.objective),
      APPROACH: project.approach.length > 0,
      DECISIONS: false,
      VISUAL_SYSTEM: false,
      STRUCTURE: false,
      BUILD: false,
      FIGURES: false,
      RESULTS: project.results.length > 0,
      NEXT_PROJECT: project.status === "PUBLISHED" && (await prisma.project.count({ where: { status: "PUBLISHED" } })) > 1,
      CTA: false,
    };
    let orderedKeys: (typeof CASE_STUDY_SECTION_KEYS)[number][] = [];
    let visibleByKey = new Map<string, boolean>();
    await prisma.$transaction(async (tx) => {
      const lockedProject = await tx.$queryRaw<Array<{ id: string }>>`SELECT "id" FROM "Project" WHERE "id" = ${projectId} FOR UPDATE`;
      if (!lockedProject.length) throw new Error("PROJECT_NOT_FOUND");
      const [storyRows, existing] = await Promise.all([
        tx.$queryRaw<Array<{ story: string | null }>>`SELECT "story" FROM "ProjectOverview" WHERE "projectId" = ${projectId}`,
        tx.$queryRaw<Array<{ key: string; visible: boolean; sortOrder: number }>>`SELECT "key"::text AS "key", "visible", "sortOrder" FROM "ProjectCaseStudySection" WHERE "projectId" = ${projectId} ORDER BY "sortOrder" ASC, "key" ASC`,
      ]);
      defaults.STORY = Boolean(project.overview?.context || project.overview?.challenge || project.overview?.objective || storyRows[0]?.story);
      const existingKeys = new Set(existing.map((section) => section.key));
      orderedKeys = [
        ...existing.map((section) => section.key as (typeof CASE_STUDY_SECTION_KEYS)[number]),
        ...CASE_STUDY_SECTION_KEYS.filter((key) => !existingKeys.has(key)),
      ];
      visibleByKey = new Map(existing.map((section) => [section.key, section.visible]));
      for (const [sortOrder, key] of orderedKeys.entries()) {
        const isExisting = existingKeys.has(key);
        if (isExisting) {
          await tx.$executeRaw`UPDATE "ProjectCaseStudySection" SET "sortOrder" = ${sortOrder}, "updatedAt" = NOW(), "overviewId" = CASE WHEN ${key === "STORY"} THEN COALESCE("overviewId", (SELECT "id" FROM "ProjectOverview" WHERE "projectId" = ${projectId})) ELSE "overviewId" END WHERE "projectId" = ${projectId} AND "key" = ${key}::"ProjectCaseStudySectionKey"`;
        } else {
          await tx.$executeRaw`INSERT INTO "ProjectCaseStudySection" ("id", "projectId", "key", "visible", "sortOrder", "overviewId", "createdAt", "updatedAt") VALUES (${randomUUID()}, ${projectId}, ${key}::"ProjectCaseStudySectionKey", ${defaults[key]}, ${sortOrder}, CASE WHEN ${key === "STORY"} THEN (SELECT "id" FROM "ProjectOverview" WHERE "projectId" = ${projectId}) ELSE NULL END, NOW(), NOW()) ON CONFLICT ("projectId", "key") DO NOTHING`;
        }
      }
    });
    return { success: true as const, sections: orderedKeys.map((key) => ({ key, visible: visibleByKey.get(key) ?? defaults[key] })) };
  } catch (error) {
    if (error instanceof Error && error.message === "PROJECT_NOT_FOUND") return { success: false as const, error: "Projet introuvable." };
    if (isCaseStudySchemaUnavailable(error)) {
      return { success: false as const, error: "Le schéma Case Study doit être migré avant l’initialisation des sections." };
    }
    console.error("Erreur d’initialisation des sections :", error);
    return { success: false as const, error: "Impossible d’initialiser les sections." };
  }
}

function normalizeProjectData(
  data: z.output<typeof projectFormSchema>,
) {
  const serviceIds = [
    ...new Set(
      data.services
        .map(
          (service) =>
            service.serviceId,
        )
        .filter(Boolean),
    ),
  ];

  const skillIds = [
    ...new Set(
      data.selectedSkills.filter(
        Boolean,
      ),
    ),
  ];

  const validRoles = data.roles.filter(
    (role) =>
      role.title.trim(),
  );

  const validServices =
    data.services.filter(
      (service) =>
        service.serviceId,
    );

  const validApproach =
    data.approach.filter(
      (step) =>
        step.title.trim() &&
        step.description.trim(),
    );

  const validResults =
    data.results.filter(
      (result) =>
        result.content.trim(),
    );

  const hasOverview = Boolean(
    data.overview?.context?.trim() ||
    data.overview?.challenge?.trim() ||
    data.overview?.objective?.trim() ||
    data.overview?.story?.trim(),
  );

  const persistedCoverImage =
    data.coverImage?.url &&
    !data.coverImage.url.startsWith(
      "blob:",
    )
      ? data.coverImage.url
      : null;

  const persistedGallery =
    data.gallery.filter(
      (image) =>
        image.url &&
        !image.url.startsWith("blob:"),
    );

  return {
    serviceIds,
    skillIds,
    validRoles,
    validServices,
    validApproach,
    validResults,
    hasOverview,
    persistedCoverImage,
    persistedGallery,
  };
}

async function validateProjectReferences(
  data: z.output<typeof projectFormSchema>,
) {
  if (data.categoryId) {
    const category =
      await prisma.category.findUnique({
        where: {
          id: data.categoryId,
        },
        select: {
          id: true,
        },
      });

    if (!category) {
      return "La catégorie sélectionnée est introuvable.";
    }
  }

  const {
    serviceIds,
    skillIds,
  } = normalizeProjectData(data);

  if (serviceIds.length > 0) {
    const services =
      await prisma.service.findMany({
        where: {
          id: {
            in: serviceIds,
          },
        },
        select: {
          id: true,
        },
      });

    if (
      services.length !==
      serviceIds.length
    ) {
      return "Un ou plusieurs services sélectionnés sont introuvables.";
    }
  }

  if (skillIds.length > 0) {
    const skills =
      await prisma.skill.findMany({
        where: {
          id: {
            in: skillIds,
          },
        },
        select: {
          id: true,
        },
      });

    if (
      skills.length !==
      skillIds.length
    ) {
      return "Une ou plusieurs compétences sélectionnées sont introuvables.";
    }
  }

  return null;
}

/* =========================================================
   READ — Projet existant
   ========================================================= */

export async function getProjectById(
  projectId: string,
) {
  await requireAdmin();
  if (
    !projectId ||
    projectId === "new"
  ) {
    return {
      success: false as const,
      error:
        "Identifiant de projet invalide.",
    };
  }

  try {
    const project =
      await prisma.project.findUnique({
        where: {
          id: projectId,
        },

        include: {
          overview: true,

          roles: {
            orderBy: {
              sortOrder: "asc",
            },
          },

          services: {
            orderBy: {
              sortOrder: "asc",
            },

            include: {
              service: {
                select: {
                  id: true,
                  title: true,
                  slug: true,
                },
              },
            },
          },

          skills: {
            include: {
              skill: {
                select: {
                  id: true,
                  name: true,
                  slug: true,
                  type: true,
                  icon: true,
                },
              },
            },
          },

          approach: {
            orderBy: {
              sortOrder: "asc",
            },
          },

          results: {
            orderBy: {
              sortOrder: "asc",
            },
          },

          images: {
            orderBy: {
              sortOrder: "asc",
            },
          },

          category: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
        },
      });

    if (!project) {
      return {
        success: false as const,
        error: "Projet introuvable.",
      };
    }

    const coverImageUrl = getImageUrl(project.coverImage);

    return {
      success: true as const,

      project: {
        id: project.id,

        title: project.title,

        slug: project.slug,

        shortDescription:
          project.shortDescription,

        description:
          project.description ?? "",

        client:
          project.client ?? "",

        year: project.year
          ? String(project.year)
          : "",

        duration:
          project.duration ?? "",

        status: project.status,

        featured:
          project.featured,

        coverImage:
          coverImageUrl
            ? {
                url: coverImageUrl,

                name:
                  coverImageUrl
                    .split("/")
                    .pop() ??
                  "Image de couverture",
              }
            : null,

        liveUrl:
          project.liveUrl ?? "",

        caseStudyUrl:
          project.caseStudyUrl ?? "",

        categoryId:
          project.categoryId ?? "",

        overview: {
          context:
            project.overview
              ?.context ?? "",

          challenge:
            project.overview
              ?.challenge ?? "",

          objective:
            project.overview
              ?.objective ?? "",
        },

        roles:
          project.roles.map(
            (role) => ({
              id: role.id,

              title:
                role.title,

              sortOrder:
                role.sortOrder,
            }),
          ),

        services:
          project.services.map(
            (item) => ({
              id: item.id,

              serviceId:
                item.serviceId,

              sortOrder:
                item.sortOrder,
            }),
          ),

        selectedSkills:
          project.skills.map(
            (item) =>
              item.skillId,
          ),

        approach:
          project.approach.map(
            (step) => ({
              id: step.id,

              number:
                step.number,

              title:
                step.title,

              description:
                step.description,

              sortOrder:
                step.sortOrder,
            }),
          ),

        results:
          project.results.map(
            (result) => ({
              id: result.id,

              content:
                result.content,

              sortOrder:
                result.sortOrder,
            }),
          ),

        gallery:
          project.images.map(
            (image) => ({
              id: image.id,

              name:
                image.title ||
                image.url
                  .split("/")
                  .pop() ||
                "Image",

              url: image.url,

              alt:
                image.alt ?? "",

              title:
                image.title ?? "",

              width:
                image.width,

              height:
                image.height,

              sortOrder:
                image.sortOrder,
            }),
          ),
      },
    };
  } catch (error) {
    console.error(
      "Erreur lors du chargement du projet :",
      error,
    );

    return {
      success: false as const,
      error:
        "Impossible de charger le projet.",
    };
  }
}

/* =========================================================
   CREATE — Nouveau projet
   ========================================================= */

export async function createProject(
  input: CreateProjectInput,
) {
  await requireAdmin();
  const parsed =
    projectFormSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false as const,

      error:
        parsed.error.issues[0]?.message ??
        "Les données du projet sont invalides.",
    };
  }

  const data = parsed.data;

  try {
    const existingProject =
      await prisma.project.findUnique({
        where: {
          slug: data.slug,
        },

        select: {
          id: true,
        },
      });

    if (existingProject) {
      return {
        success: false as const,

        error:
          "Un projet utilisant déjà ce slug existe.",
      };
    }

    const referenceError =
      await validateProjectReferences(
        data,
      );

    if (referenceError) {
      return {
        success: false as const,
        error: referenceError,
      };
    }

    const normalized =
      normalizeProjectData(data);

    const project =
      await prisma.project.create({
        data: {
          title: data.title,

          slug: data.slug,

          shortDescription:
            data.shortDescription,

          description: data.description || null,
          client: data.client || null,
          year: data.year ? Number(data.year) : null,
          duration: data.duration || null,

          status: data.status,

          featured: data.featured,
          coverImage: normalized.persistedCoverImage,
          liveUrl: data.liveUrl || null,
          caseStudyUrl: data.caseStudyUrl || null,
          categoryId: data.categoryId || null,

          overview:
            normalized.hasOverview
              ? {
                  create: {
                    context:
                      data.overview?.context ?? "",

                    challenge:
                      data.overview?.challenge ?? "",

                    objective:
                      data.overview?.objective ?? "",
                  },
                }
              : undefined,

          roles:
            normalized.validRoles
              .length > 0
              ? {
                  create:
                    normalized.validRoles.map(
                      (
                        role,
                        index,
                      ) => ({
                        title:
                          role.title.trim(),

                        sortOrder:
                          index,
                      }),
                    ),
                }
              : undefined,

          services:
            normalized.validServices
              .length > 0
              ? {
                  create:
                    normalized.validServices.map(
                      (
                        service,
                        index,
                      ) => ({
                        serviceId:
                          service.serviceId,

                        sortOrder:
                          index,
                      }),
                    ),
                }
              : undefined,

          skills:
            normalized.skillIds
              .length > 0
              ? {
                  create:
                    normalized.skillIds.map(
                      (skillId) => ({
                        skillId,
                      }),
                    ),
                }
              : undefined,

          approach:
            normalized.validApproach
              .length > 0
              ? {
                  create:
                    normalized.validApproach.map(
                      (
                        step,
                        index,
                      ) => ({
                        number:
                          String(
                            index + 1,
                          ).padStart(
                            2,
                            "0",
                          ),

                        title:
                          step.title.trim(),

                        description:
                          step.description.trim(),

                        sortOrder:
                          index,
                      }),
                    ),
                }
              : undefined,

          results:
            normalized.validResults
              .length > 0
              ? {
                  create:
                    normalized.validResults.map(
                      (
                        result,
                        index,
                      ) => ({
                        content:
                          result.content.trim(),

                        sortOrder:
                          index,
                      }),
                    ),
                }
              : undefined,

          images:
            normalized.persistedGallery
              .length > 0
              ? {
                  create:
                    normalized.persistedGallery.map(
                      (
                        image,
                        index,
                      ) => ({
                        url: image.url,

                        alt:
                          image.alt?.trim() ||
                          null,

                        title:
                          image.title?.trim() ||
                          null,

                        width:
                          image.width ??
                          null,

                        height:
                          image.height ??
                          null,

                        sortOrder:
                          index,
                      }),
                    ),
                }
              : undefined,
        },

        select: {
          id: true,
          title: true,
          slug: true,
          status: true,
        },
      });

    return {
      success: true as const,
      project,
    };
  } catch (error) {
    console.error(
      "Erreur lors de la création du projet :",
      error,
    );

    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return {
        success: false as const,

        error:
          "Un projet utilisant déjà ce slug existe.",
      };
    }

    if (error instanceof Error) {
      return {
        success: false as const,
        error: error.message,
      };
    }

    return {
      success: false as const,

      error:
        "Impossible de créer le projet.",
    };
  }
}

/* =========================================================
   UPDATE — Projet existant
   ========================================================= */

export async function updateProject(
  projectId: string,
  input: UpdateProjectInput,
) {
  await requireAdmin();
  if (
    !projectId ||
    projectId === "new"
  ) {
    return {
      success: false as const,

      error:
        "Identifiant de projet invalide.",
    };
  }

  const parsed =
    projectFormSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false as const,

      error:
        parsed.error.issues[0]?.message ??
        "Les données du projet sont invalides.",
    };
  }

  const data = parsed.data;
  const providedFields = input as Partial<CreateProjectInput>;

  try {
    const existingProject =
      await prisma.project.findUnique({
        where: {
          id: projectId,
        },

        select: {
          id: true,
          images: { select: { id: true } },
          roles: { select: { id: true } },
          services: { select: { id: true } },
          skills: { select: { skillId: true } },
          approach: { select: { id: true } },
          results: { select: { id: true } },
        },
      });

    if (!existingProject) {
      return {
        success: false as const,
        error: "Projet introuvable.",
      };
    }

    const existingImageIds = new Set(existingProject.images.map((image) => image.id));
    const existingRoleIds = new Set(existingProject.roles.map((item) => item.id));
    const existingServiceIds = new Set(existingProject.services.map((item) => item.id));
    const existingApproachIds = new Set(existingProject.approach.map((item) => item.id));
    const existingResultIds = new Set(existingProject.results.map((item) => item.id));
    const existingSkillIds = new Set(existingProject.skills.map((item) => item.skillId));
    const submittedRoleIds = data.roles.map((item) => item.id).filter((id): id is string => Boolean(id));
    const submittedServiceIds = data.services.map((item) => item.id).filter((id): id is string => Boolean(id));
    const submittedApproachIds = data.approach.map((item) => item.id).filter((id): id is string => Boolean(id));
    const submittedResultIds = data.results.map((item) => item.id).filter((id): id is string => Boolean(id));
    const submittedImageIds = data.gallery.map((image) => image.id).filter((id): id is string => Boolean(id));
    const [foreignRoles, foreignServices, foreignApproach, foreignResults, foreignImages] = await Promise.all([
      prisma.projectRole.findMany({ where: { id: { in: submittedRoleIds }, projectId: { not: projectId } }, select: { id: true } }),
      prisma.projectService.findMany({ where: { id: { in: submittedServiceIds }, projectId: { not: projectId } }, select: { id: true } }),
      prisma.projectApproach.findMany({ where: { id: { in: submittedApproachIds }, projectId: { not: projectId } }, select: { id: true } }),
      prisma.projectResult.findMany({ where: { id: { in: submittedResultIds }, projectId: { not: projectId } }, select: { id: true } }),
      prisma.projectImage.findMany({ where: { id: { in: submittedImageIds }, projectId: { not: projectId } }, select: { id: true } }),
    ]);
    if ([foreignRoles, foreignServices, foreignApproach, foreignResults, foreignImages].some((rows) => rows.length > 0)) {
      return { success: false as const, error: "Une relation ne correspond pas à ce projet. Rechargez la page puis réessayez." };
    }

    const slugConflict =
      await prisma.project.findFirst({
        where: {
          slug: data.slug,

          NOT: {
            id: projectId,
          },
        },

        select: {
          id: true,
        },
      });

    if (slugConflict) {
      return {
        success: false as const,

        error:
          "Un autre projet utilise déjà ce slug.",
      };
    }

    const referenceError =
      await validateProjectReferences(
        data,
      );

    if (referenceError) {
      return {
        success: false as const,
        error: referenceError,
      };
    }

    const normalized =
      normalizeProjectData(data);

    /*
     * Toutes les opérations sont regroupées
     * dans une transaction Prisma array.
     *
     * On évite ici la transaction interactive
     * qui provoquait auparavant P2028.
     */

    const operations:
      Prisma.PrismaPromise<unknown>[] = [
      prisma.project.update({
        where: {
          id: projectId,
        },

        data: {
          title: data.title,

          slug: data.slug,

          shortDescription:
            data.shortDescription,

          ...(providedFields.description !== undefined ? { description: data.description || null } : {}),
          ...(providedFields.client !== undefined ? { client: data.client || null } : {}),
          ...(providedFields.year !== undefined ? { year: data.year ? Number(data.year) : null } : {}),
          ...(providedFields.duration !== undefined ? { duration: data.duration || null } : {}),

          status: data.status,

          ...(providedFields.featured !== undefined ? { featured: data.featured } : {}),
          ...(providedFields.coverImage !== undefined ? { coverImage: normalized.persistedCoverImage } : {}),
          ...(providedFields.liveUrl !== undefined ? { liveUrl: data.liveUrl || null } : {}),
          ...(providedFields.caseStudyUrl !== undefined ? { caseStudyUrl: data.caseStudyUrl || null } : {}),
          ...(providedFields.categoryId !== undefined ? { categoryId: data.categoryId || null } : {}),
        },

        select: {
          id: true,
          title: true,
          slug: true,
          status: true,
        },
      }),

    ];

    if (data.overview) {
      const overviewUpdate: Prisma.ProjectOverviewUpdateInput = {};
      if (data.overview.context !== undefined) overviewUpdate.context = data.overview.context ?? "";
      if (data.overview.challenge !== undefined) overviewUpdate.challenge = data.overview.challenge ?? "";
      if (data.overview.objective !== undefined) overviewUpdate.objective = data.overview.objective ?? "";
      if (data.overview.context !== undefined || data.overview.challenge !== undefined || data.overview.objective !== undefined || data.overview.story !== undefined) {
        operations.push(prisma.projectOverview.upsert({
          where: { projectId },
          create: {
            projectId,
            context: data.overview.context ?? "",
            challenge: data.overview.challenge ?? "",
            objective: data.overview.objective ?? "",
          },
          update: overviewUpdate,
        }));
      }
      if (data.overview.story !== undefined) {
        operations.push(prisma.$executeRaw`
          UPDATE "ProjectOverview" SET "story" = ${data.overview.story ?? null}, "updatedAt" = NOW()
          WHERE "projectId" = ${projectId}
        `);
      }
    }

    if (providedFields.roles !== undefined) operations.push(prisma.projectRole.deleteMany({ where: { projectId, ...(submittedRoleIds.length ? { id: { notIn: submittedRoleIds.filter((id) => existingRoleIds.has(id)) } } : {}) } }));
    if (providedFields.services !== undefined) operations.push(prisma.projectService.deleteMany({ where: { projectId, ...(submittedServiceIds.length ? { id: { notIn: submittedServiceIds.filter((id) => existingServiceIds.has(id)) } } : {}) } }));
    if (providedFields.approach !== undefined) operations.push(prisma.projectApproach.deleteMany({ where: { projectId, ...(submittedApproachIds.length ? { id: { notIn: submittedApproachIds.filter((id) => existingApproachIds.has(id)) } } : {}) } }));
    if (providedFields.results !== undefined) operations.push(prisma.projectResult.deleteMany({ where: { projectId, ...(submittedResultIds.length ? { id: { notIn: submittedResultIds.filter((id) => existingResultIds.has(id)) } } : {}) } }));
    if (providedFields.selectedSkills !== undefined) operations.push(prisma.projectSkill.deleteMany({ where: { projectId, skillId: { notIn: normalized.skillIds } } }));
    for (const [index, role] of (providedFields.roles !== undefined ? normalized.validRoles : []).entries()) {
      operations.push(role.id && existingRoleIds.has(role.id)
        ? prisma.projectRole.update({ where: { id: role.id }, data: { title: role.title.trim(), sortOrder: index } })
        : prisma.projectRole.create({ data: { projectId, title: role.title.trim(), sortOrder: index } }));
    }
    for (const [index, service] of (providedFields.services !== undefined ? normalized.validServices : []).entries()) {
      operations.push(service.id && existingServiceIds.has(service.id)
        ? prisma.projectService.update({ where: { id: service.id }, data: { serviceId: service.serviceId, sortOrder: index } })
        : prisma.projectService.create({ data: { projectId, serviceId: service.serviceId, sortOrder: index } }));
    }
    const skillsToAdd = providedFields.selectedSkills !== undefined ? normalized.skillIds.filter((skillId) => !existingSkillIds.has(skillId)) : [];
    if (skillsToAdd.length) operations.push(prisma.projectSkill.createMany({ data: skillsToAdd.map((skillId) => ({ projectId, skillId })) }));
    for (const [index, step] of (providedFields.approach !== undefined ? normalized.validApproach : []).entries()) {
      const stepData = { number: String(index + 1).padStart(2, "0"), title: step.title.trim(), description: step.description.trim(), sortOrder: index };
      operations.push(step.id && existingApproachIds.has(step.id)
        ? prisma.projectApproach.update({ where: { id: step.id }, data: stepData })
        : prisma.projectApproach.create({ data: { projectId, ...stepData } }));
    }
    for (const [index, result] of (providedFields.results !== undefined ? normalized.validResults : []).entries()) {
      const resultData = { content: result.content.trim(), sortOrder: index };
      operations.push(result.id && existingResultIds.has(result.id)
        ? prisma.projectResult.update({ where: { id: result.id }, data: resultData })
        : prisma.projectResult.create({ data: { projectId, ...resultData } }));
    }

    if (providedFields.gallery !== undefined) operations.push(
      prisma.projectImage.deleteMany({
        where: {
          projectId,
          ...(submittedImageIds.length ? { id: { notIn: submittedImageIds } } : {}),
        },
      }),
    );
    for (const [index, image] of (providedFields.gallery !== undefined ? normalized.persistedGallery : []).entries()) {
      const imageData = {
        url: image.url,
        alt: image.alt?.trim() || null,
        title: image.title?.trim() || null,
        width: image.width ?? null,
        height: image.height ?? null,
        sortOrder: index,
      };
      operations.push(image.id && existingImageIds.has(image.id)
        ? prisma.projectImage.update({ where: { id: image.id }, data: imageData })
        : prisma.projectImage.create({ data: { projectId, ...imageData } }));
    }

    const transactionResult =
      await prisma.$transaction(
        operations,
      );

    const project =
      transactionResult[0];

    return {
      success: true as const,
      project,
    };
  } catch (error) {
    console.error(
      "Erreur lors de la mise à jour du projet :",
      error,
    );

    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return {
        success: false as const,

        error:
          "Un autre projet utilise déjà ce slug.",
      };
    }

    if (error instanceof Error) {
      return {
        success: false as const,
        error: error.message,
      };
    }

    return {
      success: false as const,

      error:
        "Impossible de mettre à jour le projet.",
    };
  }
}

/* =========================================================
   MEDIA / LIBRARY (for project image picking & uploads)
   ========================================================= */

const MAX_IMAGE_SIZE_BYTES = 8 * 1024 * 1024;
const allowedImageTypes = new Set([
  "image/avif",
  "image/gif",
  "image/jpeg",
  "image/png",
  "image/webp",
]);

function isUniqueConstraintError(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === "P2002"
  );
}

async function isValidImageFile(file: File) {
  if (file.size > MAX_IMAGE_SIZE_BYTES || !allowedImageTypes.has(file.type)) {
    return false;
  }
  const signature = Buffer.from(await file.slice(0, 12).arrayBuffer());
  switch (file.type) {
    case "image/jpeg":
      return signature[0] === 0xff && signature[1] === 0xd8 && signature[2] === 0xff;
    case "image/png":
      return signature.subarray(0, 8).equals(
        Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
      );
    case "image/webp":
      return (
        signature.toString("ascii", 0, 4) === "RIFF" &&
        signature.toString("ascii", 8, 12) === "WEBP"
      );
    case "image/gif": {
      const header = signature.toString("ascii", 0, 6);
      return header === "GIF87a" || header === "GIF89a";
    }
    case "image/avif": {
      const brand = signature.toString("ascii", 8, 12);
      return (
        signature.toString("ascii", 4, 8) === "ftyp" &&
        (brand === "avif" || brand === "avis")
      );
    }
    default:
      return false;
  }
}

function createMediaSlug(title: string) {
  const base =
    title
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "project-image";
  return `${base}-${randomUUID().slice(0, 8)}`;
}

export async function getGalleryLibraryItems() {
  await requireAdmin();
  try {
    const items = await prisma.galleryItem.findMany({
      orderBy: [{ sortOrder: "asc" }, { updatedAt: "desc" }],
      select: {
        id: true,
        title: true,
        imageUrl: true,
        imageAlt: true,
      },
    });
    return { success: true as const, items };
  } catch (error) {
    console.error("Erreur chargement bibliotheque:", error);
    return { success: false as const, items: [], error: "Impossible de charger la bibliotheque." };
  }
}

export async function uploadProjectImageFile(formData: FormData) {
  await requireAdmin();

  const fileValue = formData.get("file");
  const file = fileValue instanceof File && fileValue.size > 0 ? fileValue : null;
  if (!file) {
    return { success: false as const, error: "Aucun fichier selectionne." };
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return { success: false as const, error: "Image trop volumineuse (8 Mo max)." };
  }
  if (!(await isValidImageFile(file))) {
    return { success: false as const, error: "Format d'image invalide." };
  }

  try {
    const imageData = new Uint8Array(await file.arrayBuffer());
    const itemId = randomUUID();
    const title = (file.name || "project-image").replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").trim() || "Project image";
    const lastItem = await prisma.galleryItem.findFirst({
      orderBy: { sortOrder: "desc" },
      select: { sortOrder: true },
    });

    const item = await prisma.galleryItem.create({
      data: {
        id: itemId,
        title,
        slug: createMediaSlug(title),
        imageUrl: `/api/gallery/${itemId}/image`,
        imageAlt: title,
        imageData,
        imageType: file.type,
        layout: "PORTRAIT",
        sortOrder: (lastItem?.sortOrder ?? -1) + 1,
        published: true,
      },
      select: { id: true, title: true, imageUrl: true, imageAlt: true },
    });

    return { success: true as const, item };
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return { success: false as const, error: "Conflit lors de l'upload. Reessayez." };
    }
    console.error("Erreur upload image projet:", error);
    return { success: false as const, error: "Impossible d'uploader l'image." };
  }
}
