import type { Metadata } from "next";
import Script from "next/script";

import localFont from "next/font/local";

import { JsonLd } from "./components/seo/JsonLd";

import { ThemeProvider } from "./components/theme/theme-provider";
import { LocaleProvider } from "./components/i18n/locale-provider";

import { Navigation } from "./components/home";

import { CustomCursor } from "./components/cursor/CustomCursor";

import { PageLoader } from "./components/loading/PageLoader";

import { PageScrollManager } from "./components/navigation/PageScrollManager";

import "./globals.css";

const sfProDisplay = localFont({
  src: [
    {
      path: "./fonts/SFPRODISPLAYREGULAR.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/SFPRODISPLAYMEDIUM.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "./fonts/SFPRODISPLAYBOLD.woff2",
      weight: "700",
      style: "normal",
    },
    {
      path: "./fonts/SFPRODISPLAYTHINITALIC.woff2",
      weight: "100",
      style: "italic",
    },
    {
      path: "./fonts/SFPRODISPLAYULTRALIGHTITALIC.woff2",
      weight: "200",
      style: "italic",
    },
    {
      path: "./fonts/SFPRODISPLAYLIGHTITALIC.woff2",
      weight: "300",
      style: "italic",
    },
    {
      path: "./fonts/SFPRODISPLAYSEMIBOLDITALIC.woff2",
      weight: "600",
      style: "italic",
    },
    {
      path: "./fonts/SFPRODISPLAYHEAVYITALIC.woff2",
      weight: "800",
      style: "italic",
    },
    {
      path: "./fonts/SFPRODISPLAYBLACKITALIC.woff2",
      weight: "900",
      style: "italic",
    },
  ],
  variable: "--font-sf-pro-display",
  display: "swap",
});

const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL}`
    : "http://localhost:3000")
).replace(/\/+$/, "");

const defaultSeoTitle =
  "Franck Ngoka | UX/UI, Web & Brand Designer in Cameroon";
const defaultSeoDescription =
  "Based in Douala, Cameroon, Franck Ngoka creates distinctive brand identities, intuitive websites and user-centered digital products for ambitious businesses.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: defaultSeoTitle,
    template: "%s | Gonar.ui",
  },
  description: defaultSeoDescription,
  keywords: [
    "Franck Ngoka",
    "UX/UI Designer",
    "Web Designer",
    "Brand Designer",
    "Brand Identity",
    "Digital Product Design",
    "Portfolio Designer",
  ],
  authors: [{ name: "Franck Ngoka" }],
  creator: "Franck Ngoka",
  publisher: "Gonar.ui",
  applicationName: "Gonar.ui Portfolio",
  alternates: {
    canonical: "/",
    languages: {
      "en-US": "/",
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: "Gonar.ui",
    title: defaultSeoTitle,
    description: defaultSeoDescription,
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Franck Ngoka — UX/UI, Web & Brand Designer in Cameroon",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: defaultSeoTitle,
    description: defaultSeoDescription,
    images: ["/opengraph-image"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  category: "design",
};

const themeInitScript = `(() => {
  try {
    const saved = localStorage.getItem("portfolio-theme");
    const theme = saved === "light" || saved === "dark" ? saved : "dark";
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    root.dataset.theme = theme;
    root.style.colorScheme = theme;
  } catch {
    const root = document.documentElement;
    root.classList.add("dark");
    root.dataset.theme = "dark";
    root.style.colorScheme = "dark";
  }
})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className="dark"
      data-theme="dark"
      suppressHydrationWarning
    >
      <body
        className={`${sfProDisplay.variable}`}
      >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:top-4 focus:left-4 focus:px-4 focus:py-2 focus:bg-[var(--portfolio-background)] focus:text-[var(--portfolio-text-primary)] focus:border focus:border-[var(--portfolio-border)] focus:rounded-md focus:outline-none focus:ring-2 focus:ring-[var(--portfolio-accent)]"
      >
        Skip to main content
      </a>
      <Script id="theme-init" strategy="beforeInteractive" dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "Person",
                "@id": `${siteUrl}/#person`,
                name: "Franck Ngoka",
                url: siteUrl,
                jobTitle: "UX/UI, Web & Brand Designer",
                description:
                  defaultSeoDescription,
              },
              {
                "@type": "WebSite",
                "@id": `${siteUrl}/#website`,
                name: "Gonar.ui",
                url: siteUrl,
                description:
                  defaultSeoDescription,
                author: {
                  "@id": `${siteUrl}/#person`,
                },
              },
            ],
          }}
        />

        <ThemeProvider>
          <LocaleProvider>
            <PageScrollManager />
            <PageLoader />
            <Navigation />
            <CustomCursor />
            {children}
          </LocaleProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}