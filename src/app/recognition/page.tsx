import type { Metadata } from "next";
import { PageBanner } from "@/components/layout/PageBanner";
import { PartnerCallout } from "@/components/sections/PartnerCallout";
import { RecognitionBrowser } from "@/components/sections/RecognitionBrowser";
import { Container } from "@/components/ui/Container";
import { organizationInfo } from "@/data/siteContent";
import { getPublishedRecognitions } from "@/lib/data/publicQueries";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "School Recognition",
  description: `Certificates of appreciation, recognition letters, and awards received by ${organizationInfo.name} (Nihnas AI) from schools for free student AI literacy sessions.`,
  path: "/recognition",
  keywords: ["Nihnas AI recognition", "school appreciation Tigray"],
});

export default async function RecognitionPage() {
  const recognitions = await getPublishedRecognitions();

  return (
    <>
      <PageBanner
        eyebrow="Appreciation & Impact"
        title="School Recognition"
        description="Certificates of appreciation, official recognition letters, and awards received from partner high schools and educational institutions in appreciation of ንሕናስ AI's free student sessions."
      />

      <section className="bg-white py-14 sm:py-16">
        <Container>
          <RecognitionBrowser items={recognitions} />
        </Container>
      </section>

      <PartnerCallout />
    </>
  );
}
