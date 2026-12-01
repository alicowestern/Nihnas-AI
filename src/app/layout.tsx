import type { Metadata } from "next";
import "@fontsource/plus-jakarta-sans/400.css";
import "@fontsource/plus-jakarta-sans/500.css";
import "@fontsource/plus-jakarta-sans/600.css";
import "@fontsource/plus-jakarta-sans/700.css";
import "@fontsource/noto-sans-ethiopic/400.css";
import "@fontsource/noto-sans-ethiopic/600.css";
import "@fontsource/noto-sans-ethiopic/700.css";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { PublicFooterGate } from "@/components/layout/PublicFooterGate";
import { organizationInfo } from "@/data/siteContent";
import { getPublicSiteSettings } from "@/lib/data/publicQueries";
import "./globals.css";

export const metadata: Metadata = {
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

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const settings = await getPublicSiteSettings();

  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-white text-slate-900">
        <Header logoUrl={settings.logoUrl} orgName={settings.organizationName} />
        <main className="flex-1">{children}</main>
        <PublicFooterGate>
          <Footer settings={settings} />
        </PublicFooterGate>
      </body>
    </html>
  );
}
