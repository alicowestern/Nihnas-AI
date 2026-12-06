import type { Metadata } from "next";
import { Suspense } from "react";
import "@fontsource/plus-jakarta-sans/400.css";
import "@fontsource/plus-jakarta-sans/500.css";
import "@fontsource/plus-jakarta-sans/600.css";
import "@fontsource/plus-jakarta-sans/700.css";
import "@fontsource/noto-sans-ethiopic/400.css";
import "@fontsource/noto-sans-ethiopic/600.css";
import "@fontsource/noto-sans-ethiopic/700.css";
import {
  PublicSiteFooter,
  PublicSiteHeader,
} from "@/components/layout/PublicSiteChrome";
import {
  BRAND_DISPLAY_NAME,
  DEFAULT_SEO_DESCRIPTION,
  DEFAULT_SEO_KEYWORDS,
  DEFAULT_SEO_TITLE,
  buildRootJsonLd,
  serializeJsonLd,
} from "@/lib/seo";
import { getSiteUrl } from "@/lib/siteUrl";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: getSiteUrl(),
  title: {
    default: DEFAULT_SEO_TITLE,
    template: `%s | ${BRAND_DISPLAY_NAME}`,
  },
  description: DEFAULT_SEO_DESCRIPTION,
  applicationName: BRAND_DISPLAY_NAME,
  keywords: DEFAULT_SEO_KEYWORDS,
  authors: [{ name: BRAND_DISPLAY_NAME, url: "/" }],
  creator: BRAND_DISPLAY_NAME,
  publisher: BRAND_DISPLAY_NAME,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: BRAND_DISPLAY_NAME,
    url: "/",
    title: DEFAULT_SEO_TITLE,
    description: DEFAULT_SEO_DESCRIPTION,
    images: [
      {
        url: "/logo.png",
        width: 500,
        height: 500,
        alt: `${BRAND_DISPLAY_NAME} Official Logo`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: DEFAULT_SEO_TITLE,
    description: DEFAULT_SEO_DESCRIPTION,
    images: ["/logo.png"],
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
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const jsonLd = buildRootJsonLd();

  return (
    <html lang="en" data-scroll-behavior="smooth" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-white text-slate-900">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
        />
        <Suspense
          fallback={
            <header
              aria-hidden="true"
              className="sticky top-0 z-40 h-[72px] border-b border-slate-200 bg-white"
            />
          }
        >
          <PublicSiteHeader />
        </Suspense>
        <main className="flex-1">{children}</main>
        <Suspense fallback={null}>
          <PublicSiteFooter />
        </Suspense>
      </body>
    </html>
  );
}
