-- CreateEnum
CREATE TYPE "ProjectCaseStudySectionKey" AS ENUM ('HERO', 'MAIN_VISUAL', 'GALLERY', 'STORY', 'APPROACH', 'DECISIONS', 'VISUAL_SYSTEM', 'STRUCTURE', 'BUILD', 'FIGURES', 'RESULTS', 'NEXT_PROJECT', 'CTA');

-- CreateEnum
CREATE TYPE "ProjectFontStyle" AS ENUM ('DISPLAY', 'HEADING', 'BODY', 'CAPTION');

-- AlterTable
ALTER TABLE "Project" ADD COLUMN     "audience" TEXT,
ADD COLUMN     "coverMediaId" TEXT,
ADD COLUMN     "manualNextProjectId" TEXT,
ADD COLUMN     "seoDescription" TEXT,
ADD COLUMN     "seoImage" TEXT,
ADD COLUMN     "seoTitle" TEXT;

-- AlterTable
ALTER TABLE "ProjectOverview" ADD COLUMN     "story" TEXT;

-- AlterTable
ALTER TABLE "ProjectImage" ADD COLUMN     "mediaId" TEXT;

-- CreateTable
CREATE TABLE "ProjectCaseStudySection" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "key" "ProjectCaseStudySectionKey" NOT NULL,
    "visible" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "overviewId" TEXT,
    "mainVisualMediaId" TEXT,
    "visualSystemId" TEXT,
    "pageStructureId" TEXT,
    "buildId" TEXT,
    "figuresId" TEXT,
    "ctaId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProjectCaseStudySection_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProjectMedia" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "alt" TEXT,
    "title" TEXT,
    "width" INTEGER,
    "height" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProjectMedia_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProjectDecision" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "number" TEXT,
    "label" TEXT,
    "heading" TEXT NOT NULL,
    "subheading" TEXT,
    "body" TEXT NOT NULL,
    "quoteText" TEXT,
    "translation" TEXT,
    "proof" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProjectDecision_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProjectDecisionMedia" (
    "id" TEXT NOT NULL,
    "decisionId" TEXT NOT NULL,
    "mediaId" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ProjectDecisionMedia_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProjectVisualSystem" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "heading" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "visible" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "ProjectVisualSystem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProjectVisualColor" (
    "id" TEXT NOT NULL,
    "visualSystemId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "hex" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "ProjectVisualColor_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProjectVisualFont" (
    "id" TEXT NOT NULL,
    "visualSystemId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "use" TEXT NOT NULL,
    "sample" TEXT NOT NULL,
    "style" "ProjectFontStyle" NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "ProjectVisualFont_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProjectPageStructure" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "heading" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "visible" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "ProjectPageStructure_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProjectStructurePage" (
    "id" TEXT NOT NULL,
    "structureId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "ProjectStructurePage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProjectBuild" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "heading" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "visible" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "ProjectBuild_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProjectBuildNote" (
    "id" TEXT NOT NULL,
    "buildId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "ProjectBuildNote_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProjectFigures" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "heading" TEXT NOT NULL,
    "visible" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "ProjectFigures_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProjectFigure" (
    "id" TEXT NOT NULL,
    "figuresId" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "unit" TEXT,
    "label" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "ProjectFigure_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProjectCTA" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "eyebrow" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "titleAccent" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "primaryLabel" TEXT NOT NULL,
    "primaryHref" TEXT,
    "secondaryLabel" TEXT NOT NULL,
    "secondaryHref" TEXT,
    "visible" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "ProjectCTA_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ProjectCaseStudySection_overviewId_key" ON "ProjectCaseStudySection"("overviewId");

-- CreateIndex
CREATE UNIQUE INDEX "ProjectCaseStudySection_mainVisualMediaId_key" ON "ProjectCaseStudySection"("mainVisualMediaId");

-- CreateIndex
CREATE UNIQUE INDEX "ProjectCaseStudySection_visualSystemId_key" ON "ProjectCaseStudySection"("visualSystemId");

-- CreateIndex
CREATE UNIQUE INDEX "ProjectCaseStudySection_pageStructureId_key" ON "ProjectCaseStudySection"("pageStructureId");

-- CreateIndex
CREATE UNIQUE INDEX "ProjectCaseStudySection_buildId_key" ON "ProjectCaseStudySection"("buildId");

-- CreateIndex
CREATE UNIQUE INDEX "ProjectCaseStudySection_figuresId_key" ON "ProjectCaseStudySection"("figuresId");

-- CreateIndex
CREATE UNIQUE INDEX "ProjectCaseStudySection_ctaId_key" ON "ProjectCaseStudySection"("ctaId");

-- CreateIndex
CREATE INDEX "ProjectCaseStudySection_projectId_visible_sortOrder_idx" ON "ProjectCaseStudySection"("projectId", "visible", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "ProjectCaseStudySection_projectId_key_key" ON "ProjectCaseStudySection"("projectId", "key");

-- CreateIndex
CREATE INDEX "ProjectMedia_projectId_idx" ON "ProjectMedia"("projectId");

-- CreateIndex
CREATE UNIQUE INDEX "ProjectMedia_projectId_url_key" ON "ProjectMedia"("projectId", "url");

-- CreateIndex
CREATE INDEX "ProjectDecision_projectId_sortOrder_idx" ON "ProjectDecision"("projectId", "sortOrder");

-- CreateIndex
CREATE INDEX "ProjectDecisionMedia_decisionId_sortOrder_idx" ON "ProjectDecisionMedia"("decisionId", "sortOrder");

-- CreateIndex
CREATE INDEX "ProjectDecisionMedia_mediaId_idx" ON "ProjectDecisionMedia"("mediaId");

-- CreateIndex
CREATE UNIQUE INDEX "ProjectDecisionMedia_decisionId_mediaId_key" ON "ProjectDecisionMedia"("decisionId", "mediaId");

-- CreateIndex
CREATE UNIQUE INDEX "ProjectVisualSystem_projectId_key" ON "ProjectVisualSystem"("projectId");

-- CreateIndex
CREATE INDEX "ProjectVisualColor_visualSystemId_sortOrder_idx" ON "ProjectVisualColor"("visualSystemId", "sortOrder");

-- CreateIndex
CREATE INDEX "ProjectVisualFont_visualSystemId_sortOrder_idx" ON "ProjectVisualFont"("visualSystemId", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "ProjectPageStructure_projectId_key" ON "ProjectPageStructure"("projectId");

-- CreateIndex
CREATE INDEX "ProjectStructurePage_structureId_sortOrder_idx" ON "ProjectStructurePage"("structureId", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "ProjectBuild_projectId_key" ON "ProjectBuild"("projectId");

-- CreateIndex
CREATE INDEX "ProjectBuildNote_buildId_sortOrder_idx" ON "ProjectBuildNote"("buildId", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "ProjectFigures_projectId_key" ON "ProjectFigures"("projectId");

-- CreateIndex
CREATE INDEX "ProjectFigure_figuresId_sortOrder_idx" ON "ProjectFigure"("figuresId", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "ProjectCTA_projectId_key" ON "ProjectCTA"("projectId");

-- CreateIndex
CREATE INDEX "Project_manualNextProjectId_idx" ON "Project"("manualNextProjectId");

-- CreateIndex
CREATE INDEX "ProjectImage_mediaId_idx" ON "ProjectImage"("mediaId");

-- AddForeignKey
ALTER TABLE "Project" ADD CONSTRAINT "Project_coverMediaId_fkey" FOREIGN KEY ("coverMediaId") REFERENCES "ProjectMedia"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Project" ADD CONSTRAINT "Project_manualNextProjectId_fkey" FOREIGN KEY ("manualNextProjectId") REFERENCES "Project"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectImage" ADD CONSTRAINT "ProjectImage_mediaId_fkey" FOREIGN KEY ("mediaId") REFERENCES "ProjectMedia"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectCaseStudySection" ADD CONSTRAINT "ProjectCaseStudySection_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectCaseStudySection" ADD CONSTRAINT "ProjectCaseStudySection_overviewId_fkey" FOREIGN KEY ("overviewId") REFERENCES "ProjectOverview"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectCaseStudySection" ADD CONSTRAINT "ProjectCaseStudySection_mainVisualMediaId_fkey" FOREIGN KEY ("mainVisualMediaId") REFERENCES "ProjectMedia"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectCaseStudySection" ADD CONSTRAINT "ProjectCaseStudySection_visualSystemId_fkey" FOREIGN KEY ("visualSystemId") REFERENCES "ProjectVisualSystem"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectCaseStudySection" ADD CONSTRAINT "ProjectCaseStudySection_pageStructureId_fkey" FOREIGN KEY ("pageStructureId") REFERENCES "ProjectPageStructure"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectCaseStudySection" ADD CONSTRAINT "ProjectCaseStudySection_buildId_fkey" FOREIGN KEY ("buildId") REFERENCES "ProjectBuild"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectCaseStudySection" ADD CONSTRAINT "ProjectCaseStudySection_figuresId_fkey" FOREIGN KEY ("figuresId") REFERENCES "ProjectFigures"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectCaseStudySection" ADD CONSTRAINT "ProjectCaseStudySection_ctaId_fkey" FOREIGN KEY ("ctaId") REFERENCES "ProjectCTA"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectMedia" ADD CONSTRAINT "ProjectMedia_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectDecision" ADD CONSTRAINT "ProjectDecision_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectDecisionMedia" ADD CONSTRAINT "ProjectDecisionMedia_decisionId_fkey" FOREIGN KEY ("decisionId") REFERENCES "ProjectDecision"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectDecisionMedia" ADD CONSTRAINT "ProjectDecisionMedia_mediaId_fkey" FOREIGN KEY ("mediaId") REFERENCES "ProjectMedia"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectVisualSystem" ADD CONSTRAINT "ProjectVisualSystem_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectVisualColor" ADD CONSTRAINT "ProjectVisualColor_visualSystemId_fkey" FOREIGN KEY ("visualSystemId") REFERENCES "ProjectVisualSystem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectVisualFont" ADD CONSTRAINT "ProjectVisualFont_visualSystemId_fkey" FOREIGN KEY ("visualSystemId") REFERENCES "ProjectVisualSystem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectPageStructure" ADD CONSTRAINT "ProjectPageStructure_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectStructurePage" ADD CONSTRAINT "ProjectStructurePage_structureId_fkey" FOREIGN KEY ("structureId") REFERENCES "ProjectPageStructure"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectBuild" ADD CONSTRAINT "ProjectBuild_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectBuildNote" ADD CONSTRAINT "ProjectBuildNote_buildId_fkey" FOREIGN KEY ("buildId") REFERENCES "ProjectBuild"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectFigures" ADD CONSTRAINT "ProjectFigures_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectFigure" ADD CONSTRAINT "ProjectFigure_figuresId_fkey" FOREIGN KEY ("figuresId") REFERENCES "ProjectFigures"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjectCTA" ADD CONSTRAINT "ProjectCTA_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;
