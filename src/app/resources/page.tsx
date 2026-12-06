import type { Metadata } from "next";
import { PageBanner } from "@/components/layout/PageBanner";
import { ResourcesBrowser } from "@/components/sections/ResourcesBrowser";
import { Container } from "@/components/ui/Container";
import { organizationInfo } from "@/data/siteContent";
import { getPublishedResources } from "@/lib/data/publicQueries";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Resources",
  description: `Free educational guides, worksheets, videos, and study links for Grade 9–12 students from ${organizationInfo.name} (Nihnas AI).`,
  path: "/resources",
  keywords: ["Nihnas AI resources", "AI literacy study guides"],
});

export default async function ResourcesPage() {
  const resources = await getPublishedResources();

  return (
    <>
      <PageBanner
        eyebrow="Free Learning Materials"
        title="Resources"
        description="Organized guides, worksheets, short educational video links, and teacher outlines aligned with our three learning themes."
      />

      <section className="bg-white py-14 sm:py-16">
        <Container>
          <ResourcesBrowser resources={resources} />
        </Container>
      </section>
    </>
  );
}
