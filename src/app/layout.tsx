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
import { organizationInfo } from "@/data/siteContent";
import { getSiteUrl } from "@/lib/siteUrl";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: getSiteUrl(),
  title: {
    default: `${organizationInfo.name} — ${organizationInfo.subtitle}`,
    template: `%s | ${organizationInfo.name}`,
  },
  description: `${organizationInfo.name} is a youth-led AI literacy and digital empowerment initiative in Mekelle, Tigray, Ethiopia. ${organizationInfo.tagline}`,
  icons: {
    icon: "/logo.png",
    apple: "/logo.png",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-white text-slate-900">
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
