import type { Metadata } from "next";

import { Hero } from "./components/home/hero";

import { WorkSection } from "./components/home/work-section";

import { GallerySection } from "./components/home/gallery-section";

import { ProcessSection } from "./components/home/process-section";

import { ServicesSection } from "./components/home/services";

import { WhyChooseMeSection } from "./components/home/why-choose-me-section";

import { ToolboxSection } from "./components/home/toolbox-section";

import { TestimonialsSection } from "./components/home/testimonials";

import { ContactSection } from "./components/home/contact-section";

import { Footer } from "./components/home/FooterSection";

import { getPublishedProjects } from "../services/projects/project.service";

import { getFeaturedServices } from "../services/services/service.service";

import { getFeaturedTestimonials } from "../services/testimonials/testimonial.service";

import { getSiteSettings } from "../services/site-settings/site-settings.service";

import { getPublishedGalleryItems } from "../services/gallery/gallery.service";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const title =
    settings.seoTitle?.trim() ||
    "Franck Ngoka | UX/UI, Web & Brand Designer in Cameroon";
  const description =
    settings.seoDescription?.trim() ||
    "Based in Douala, Cameroon, Franck Ngoka creates distinctive brand identities, intuitive websites and user-centered digital products for ambitious businesses.";
  const image = settings.ogImageUrl?.trim() || "/opengraph-image";

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: "Franck Ngoka — UX/UI, Web & Brand Designer in Cameroon",
        },
      ],
    },
    twitter: {
      title,
      description,
      images: [image],
    },
  };
}

export default async function HomePage() {
  const [
    projects,
    services,
    testimonials,
    settings,
    galleryItems,
  ] = await Promise.all([
    getPublishedProjects(),
    getFeaturedServices(),
    getFeaturedTestimonials(),
    getSiteSettings(),
    getPublishedGalleryItems(8),
  ]);

  const publishedProjects = projects.map((project) => ({
    slug: project.slug,

    title: project.title,

    category: project.category?.name ?? "Project",

    year: project.year?.toString() ?? "—",

    description:
      project.description ?? project.shortDescription,

    shortDescription: project.shortDescription,

    image:
      project.coverMedia?.url ??
      project.coverImage ??
      project.images[0]?.url ??
      "",

    imageAlt:
      project.coverMedia?.alt ??
      project.images[0]?.alt ??
      "",
    images: project.images.map((image) => image.url),

    services: project.services.map(
      ({ service }) => service.title,
    ),

    featured: project.featured,
  }));

  return (
    <main id="main-content">
      <Hero
        siteName={settings.siteName}
        ownerName={settings.ownerName}
        siteDescription={settings.siteDescription}
        isAvailableForProjects={
          settings.isAvailableForProjects
        }
        location={settings.location}
      />

      <WorkSection projects={publishedProjects} />

      <ServicesSection services={services} />

      <GallerySection items={galleryItems} />

      <WhyChooseMeSection />

      <ProcessSection />

      <ToolboxSection />

      <TestimonialsSection testimonials={testimonials} />

      <ContactSection settings={settings} />

      <Footer
  settings={{
    linkedinUrl: settings.linkedinUrl,
    behanceUrl: settings.behanceUrl,
    githubUrl: settings.githubUrl,
  }}
/>
    </main>
  );
}