import type { Metadata } from "next";
import { PageBanner } from "@/components/layout/PageBanner";
import { GalleryBrowser } from "@/components/sections/GalleryBrowser";
import { Container } from "@/components/ui/Container";
import { organizationInfo } from "@/data/siteContent";
import { getPublishedGalleryItems } from "@/lib/data/publicQueries";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Gallery",
  description: `Photos and short educational videos from ${organizationInfo.name} (Nihnas AI) school sessions and youth learning activities.`,
  path: "/gallery",
  keywords: ["Nihnas AI gallery", "ንሕናስ AI photos"],
});

export default async function GalleryPage() {
  const items = await getPublishedGalleryItems();

  return (
    <>
      <PageBanner
        eyebrow="Activities & Media"
        title="Gallery"
        description="Photos and short educational videos from interactive high-school awareness sessions and youth learning activities."
      />

      <section className="bg-white py-14 sm:py-16">
        <Container>
          <GalleryBrowser items={items} />
        </Container>
      </section>
    </>
  );
}

