import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { PublicFooterGate } from "@/components/layout/PublicFooterGate";
import { getPublicSiteSettings } from "@/lib/data/publicQueries";

export async function PublicSiteHeader() {
  const settings = await getPublicSiteSettings();
  return <Header logoUrl={settings.logoUrl} orgName={settings.organizationName} />;
}

export async function PublicSiteFooter() {
  const settings = await getPublicSiteSettings();
  return (
    <PublicFooterGate>
      <Footer settings={settings} />
    </PublicFooterGate>
  );
}
