import { HeroSection } from "@/components/sections/HeroSection";
import { MissionSection } from "@/components/sections/MissionSection";
import { PartnerCallout } from "@/components/sections/PartnerCallout";
import { ProgramsPreview } from "@/components/sections/ProgramsPreview";
import { RegionalFocusSection } from "@/components/sections/RegionalFocusSection";
import { TeamSection } from "@/components/sections/TeamSection";
import { UpdatesPreviewSection } from "@/components/sections/UpdatesPreviewSection";
import {
  getPublicSiteSettings,
  getPublishedAnnouncements,
  getPublishedEvents,
  getPublishedPrograms,
  getPublishedTeamProfiles,
  getVerifiedImpactMetrics,
} from "@/lib/data/publicQueries";

export default async function HomePage() {
  const [settings, programs, announcements, events, team, verifiedMetrics] =
    await Promise.all([
      getPublicSiteSettings(),
      getPublishedPrograms(),
      getPublishedAnnouncements(),
      getPublishedEvents(),
      getPublishedTeamProfiles(),
      getVerifiedImpactMetrics(),
    ]);

  return (
    <>
      <HeroSection settings={settings} />
      <MissionSection />
      <ProgramsPreview programs={programs} />
      <UpdatesPreviewSection announcements={announcements} events={events} />
      <TeamSection members={team} />
      <RegionalFocusSection
        pilotItems={settings.pilotPlanItems}
        verifiedMetrics={verifiedMetrics}
      />
      <PartnerCallout />
    </>
  );
}
