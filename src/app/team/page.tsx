import type { Metadata } from "next";
import { PageBanner } from "@/components/layout/PageBanner";
import { PartnerCallout } from "@/components/sections/PartnerCallout";
import { TeamSection } from "@/components/sections/TeamSection";
import { organizationInfo } from "@/data/siteContent";
import { getPublishedTeamProfiles } from "@/lib/data/publicQueries";

export const metadata: Metadata = {
  title: "Our Team",
  description: `Public founding team profiles for ${organizationInfo.name} (up to five founding members).`,
};

export default async function TeamPage() {
  const team = await getPublishedTeamProfiles();

  return (
    <>
      <PageBanner
        eyebrow="Youth-Led Leadership"
        title="Our Team"
        description="Public profiles for the founding team guiding ንሕናስ AI—supporting up to five founding members initially."
      />

      <TeamSection members={team} showHeading />
      <PartnerCallout />
    </>
  );
}
