import type { Metadata } from "next";
import { PageBanner } from "@/components/layout/PageBanner";
import { AnnouncementsBrowser } from "@/components/sections/AnnouncementsBrowser";
import { Container } from "@/components/ui/Container";
import { organizationInfo } from "@/data/siteContent";
import { getPublishedAnnouncements } from "@/lib/data/publicQueries";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Announcements",
  description: `Official updates and school outreach notices from ${organizationInfo.name} (Nihnas AI).`,
  path: "/announcements",
  keywords: ["Nihnas AI announcements", "ንሕናስ AI updates"],
});

export default async function AnnouncementsPage() {
  const announcements = await getPublishedAnnouncements();

  return (
    <>
      <PageBanner
        eyebrow="News & Updates"
        title="Announcements"
        description="Official notices on high-school awareness sessions, learning materials, and initiative updates."
      />

      <section className="bg-white py-14 sm:py-16">
        <Container>
          <AnnouncementsBrowser announcements={announcements} />
        </Container>
      </section>
    </>
  );
}
