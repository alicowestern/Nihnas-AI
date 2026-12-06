import type { Metadata } from "next";
import { officialSocialLinks, organizationInfo } from "@/data/siteContent";
import { getSiteUrl } from "@/lib/siteUrl";

export const BRAND_DISPLAY_NAME = `${organizationInfo.name} (Nihnas AI)`;

export const DEFAULT_SEO_TITLE = `${BRAND_DISPLAY_NAME} — Official Website | AI Literacy & Digital Empowerment`;

export const DEFAULT_SEO_DESCRIPTION =
  "Official website of ንሕናስ AI (Nihnas AI), a youth-led AI literacy and digital empowerment initiative for high-school students in Mekelle, Tigray, Ethiopia. Free programs, school workshops, and learning resources.";

export const DEFAULT_SEO_KEYWORDS = [
  "ንሕናስ AI",
  "Nihnas AI",
  "ንሕናስ AI official website",
  "Nihnas AI official website",
  "ንሕናስ",
  "Nihnas",
  "AI literacy Tigray",
  "AI literacy Mekelle",
  "AI literacy Ethiopia",
  "youth digital empowerment Tigray",
  "Mekelle AI literacy initiative",
];

interface PageMetadataOptions {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  imageUrl?: string | null;
  type?: "website" | "article";
  absoluteTitle?: boolean;
}

/** Builds consistent canonical, OpenGraph, and Twitter metadata for public pages. */
export function createPageMetadata({
  title,
  description,
  path,
  keywords = [],
  imageUrl,
  type = "website",
  absoluteTitle = false,
}: PageMetadataOptions): Metadata {
  const fullTitle = title.includes("Nihnas") || title.includes(organizationInfo.name)
    ? title
    : `${title} | ${BRAND_DISPLAY_NAME}`;
  const ogImage = imageUrl || "/logo.png";

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    keywords: Array.from(new Set([...DEFAULT_SEO_KEYWORDS, ...keywords])),
    alternates: {
      canonical: path,
    },
    openGraph: {
      type,
      locale: "en_US",
      siteName: BRAND_DISPLAY_NAME,
      url: path,
      title: fullTitle,
      description,
      images: [
        {
          url: ogImage,
          alt: `${BRAND_DISPLAY_NAME} — ${title}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [ogImage],
    },
  };
}

/** Returns Organization + EducationalOrganization and WebSite structured data. */
export function buildRootJsonLd() {
  const origin = getSiteUrl().origin;
  const organizationId = `${origin}/#organization`;
  const websiteId = `${origin}/#website`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["Organization", "EducationalOrganization"],
        "@id": organizationId,
        name: organizationInfo.name,
        alternateName: [
          "Nihnas AI",
          "ንሕናስ AI Official Website",
          "Nihnas AI Official Website",
        ],
        url: origin,
        logo: {
          "@type": "ImageObject",
          url: `${origin}/icon.png`,
          width: 192,
          height: 192,
        },
        image: `${origin}/logo.png`,
        email: organizationInfo.email,
        description: DEFAULT_SEO_DESCRIPTION,
        slogan: organizationInfo.tagline,
        address: {
          "@type": "PostalAddress",
          addressLocality: "Mekelle",
          addressRegion: "Tigray",
          addressCountry: "ET",
        },
        areaServed: ["Mekelle", "Tigray", "Ethiopia"],
        sameAs: officialSocialLinks.map((link) => link.url),
      },
      {
        "@type": "WebSite",
        "@id": websiteId,
        name: BRAND_DISPLAY_NAME,
        alternateName: [
          organizationInfo.name,
          "Nihnas AI",
          "ንሕናስ AI Official Website",
          "Nihnas AI Official Website",
        ],
        url: origin,
        publisher: {
          "@id": organizationId,
        },
        inLanguage: ["en", "ti"],
      },
    ],
  };
}

/** Escapes `<` so embedded JSON-LD never closes its `<script>` element. */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
