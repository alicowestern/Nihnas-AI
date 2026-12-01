import type { Metadata } from "next";
import { PageBanner } from "@/components/layout/PageBanner";
import { EventsBrowser } from "@/components/sections/EventsBrowser";
import { Container } from "@/components/ui/Container";
import { organizationInfo } from "@/data/siteContent";
import { getPublishedEvents } from "@/lib/data/publicQueries";

export const metadata: Metadata = {
  title: "Events",
  description: `Published school-based AI literacy sessions and student workshops by ${organizationInfo.name}.`,
};

export default async function EventsPage() {
  const events = await getPublishedEvents();

  return (
    <>
      <PageBanner
        eyebrow="School Sessions & Workshops"
        title="Events"
        description="Interactive 60–90-minute AI literacy sessions and student workshops across Mekelle and Tigray."
      />

      <section className="bg-white py-14 sm:py-16">
        <Container>
          <EventsBrowser events={events} />
        </Container>
      </section>
    </>
  );
}
