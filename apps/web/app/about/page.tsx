import type { Metadata } from "next";

import { About } from "../components/home/about";
import { Footer } from "../components/home/FooterSection";
import { getSiteSettings } from "../../services/site-settings/site-settings.service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About Franck Ngoka",
  description:
    "Discover Franck Ngoka's background, experience and approach to UX/UI, web and brand design.",
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    title: "About Franck Ngoka",
    description:
      "Discover Franck Ngoka's background, experience and approach to UX/UI, web and brand design.",
    url: "/about",
  },
};

export default async function AboutPage() {
  const settings = await getSiteSettings();

  return (
    <main id="main-content">
      <About
        settings={{
          linkedinUrl: settings.linkedinUrl,
          behanceUrl: settings.behanceUrl,
          instagramUrl: settings.instagramUrl,
        }}
      />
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
