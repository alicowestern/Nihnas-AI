import type { Metadata } from "next";
import { HeroSection } from "@/components/sections/HeroSection";
import { MissionSection } from "@/components/sections/MissionSection";
import { PartnerCallout } from "@/components/sections/PartnerCallout";
import { ProgramsPreview } from "@/components/sections/ProgramsPreview";
import { TeamSection } from "@/components/sections/TeamSection";
import { UpdatesPreviewSection } from "@/components/sections/UpdatesPreviewSection";
import {
  getPublicSiteSettings,
  getPublishedAnnouncements,
  getPublishedEvents,
  getPublishedPrograms,
  getPublishedTeamProfiles,
} from "@/lib/data/publicQueries";
import {
  DEFAULT_SEO_DESCRIPTION,
  DEFAULT_SEO_TITLE,
  createPageMetadata,
} from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: DEFAULT_SEO_TITLE,
  description: DEFAULT_SEO_DESCRIPTION,
  path: "/",
  absoluteTitle: true,
});

export default async function HomePage() {
  const [settings, programs, announcements, events, team] =
    await Promise.all([
      getPublicSiteSettings(),
      getPublishedPrograms(),
      getPublishedAnnouncements(),
      getPublishedEvents(),
      getPublishedTeamProfiles(),
    ]);

  return (
    <>
      <HeroSection settings={settings} />
      <MissionSection />
      <ProgramsPreview programs={programs} />
      <UpdatesPreviewSection announcements={announcements} events={events} />
      <TeamSection members={team} />
      <PartnerCallout />
    </>
  );
}
