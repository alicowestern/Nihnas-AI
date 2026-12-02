import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { StateNotice } from "@/components/ui/StateNotice";
import type { PublicAnnouncement, PublicEvent } from "@/lib/data/publicQueries";

interface UpdatesPreviewSectionProps {
  announcements: PublicAnnouncement[];
  events: PublicEvent[];
}

export function UpdatesPreviewSection({
  announcements,
  events,
}: UpdatesPreviewSectionProps) {
  const latestAnnouncements = announcements.slice(0, 2);
  const upcomingEvents = events.slice(0, 2);

  if (latestAnnouncements.length === 0 && upcomingEvents.length === 0) {
    return null;
  }

  return (
    <section className="bg-white py-16 sm:py-20">
      <Container>
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <div className="flex items-end justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <p className="text-xs font-semibold tracking-wider text-teal-700 uppercase">
                  Announcements
                </p>
                <h2 className="mt-1 text-2xl font-bold text-navy-900">
                  Latest Announcements
                </h2>
              </div>
              <Link
                href="/announcements"
                className="text-sm font-semibold text-teal-700 hover:text-teal-800"
              >
                View all →
              </Link>
            </div>

            <div className="mt-6 space-y-4">
              {latestAnnouncements.length === 0 ? (
                <StateNotice
                  variant="empty"
                  title="No published announcements yet"
                  description="Published announcements from ንሕናስ AI administrators will appear here."
                />
              ) : (
                latestAnnouncements.map((item) => (
                  <article
                    key={item.id}
                    className="rounded-lg border border-slate-200 bg-slate-50/70 p-5"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="neutral">{item.category}</Badge>
                      {item.publishedAt ? (
                        <span className="text-xs text-slate-500">
                          {new Date(item.publishedAt).toLocaleDateString()}
                        </span>
                      ) : null}
                    </div>
                    <h3 className="mt-3 text-base font-semibold text-navy-900">
                      <Link
                        href={`/announcements/${item.slug}`}
                        className="hover:text-teal-700"
                      >
                        {item.title}
                      </Link>
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {item.summary}
                    </p>
                  </article>
                ))
              )}
            </div>
          </div>

          <div>
            <div className="flex items-end justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <p className="text-xs font-semibold tracking-wider text-teal-700 uppercase">
                  School Sessions &amp; Workshops
                </p>
                <h2 className="mt-1 text-2xl font-bold text-navy-900">
                  Upcoming Events
                </h2>
              </div>
              <Link
                href="/events"
                className="text-sm font-semibold text-teal-700 hover:text-teal-800"
              >
                View all →
              </Link>
            </div>

            <div className="mt-6 space-y-4">
              {upcomingEvents.length === 0 ? (
                <StateNotice
                  variant="empty"
                  title="No published events scheduled yet"
                  description="Upcoming school sessions in Mekelle and Tigray will appear here once published by an administrator."
                />
              ) : (
                upcomingEvents.map((event) => (
                  <article
                    key={event.id}
                    className="rounded-lg border border-slate-200 bg-slate-50/70 p-5"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="teal">{event.category}</Badge>
                      <Badge variant="neutral">{event.status}</Badge>
                    </div>
                    <h3 className="mt-3 text-base font-semibold text-navy-900">
                      <Link
                        href={`/events/${event.slug}`}
                        className="hover:text-teal-700"
                      >
                        {event.title}
                      </Link>
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {event.description}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                      <span>Date: {event.eventDate ?? "TBA"}</span>
                      <span>Venue: {event.venue}</span>
                    </div>
                  </article>
                ))
              )}
            </div>

            <div className="mt-6">
              <Button href="/events" variant="outline" size="md">
                Browse Events &amp; Session Details
              </Button>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
