import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { PageBanner } from "@/components/layout/PageBanner";
import { EventRegistrationForm } from "@/components/sections/EventRegistrationForm";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { ImagePlaceholder } from "@/components/ui/ImagePlaceholder";
import { StateNotice } from "@/components/ui/StateNotice";
import { organizationInfo } from "@/data/siteContent";
import {
  getPublishedEventBySlug,
  getPublishedEvents,
} from "@/lib/data/publicQueries";
import { createPageMetadata } from "@/lib/seo";

export async function generateStaticParams() {
  const events = await getPublishedEvents();
  if (events.length === 0) {
    return [{ slug: "_placeholder" }];
  }
  return events.map((event) => ({ slug: event.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const event = await getPublishedEventBySlug(slug);

  if (!event) {
    return {
      title: "Event Not Found",
      robots: { index: false, follow: false },
    };
  }

  return createPageMetadata({
    title: event.title,
    description: `${event.description} — ${organizationInfo.name} (Nihnas AI)`,
    path: `/events/${event.slug}`,
    imageUrl: event.bannerImageUrl,
    keywords: [event.title, event.category, "Nihnas AI event"],
  });
}

async function EventDetailView({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const event = await getPublishedEventBySlug(slug);

  if (!event) {
    notFound();
  }

  await connection();
  const now = new Date();
  const opensFuture =
    event.registrationOpensAt && new Date(event.registrationOpensAt) > now;
  const closesPast =
    event.registrationClosesAt && new Date(event.registrationClosesAt) < now;
  const canRegister =
    event.status === "published" &&
    event.registrationEnabled &&
    !opensFuture &&
    !closesPast;

  return (
    <>
      <PageBanner
        eyebrow={event.category}
        title={event.title}
        description={event.description}
      />

      <section className="bg-white py-14 sm:py-16">
        <Container>
          <div className="mb-6">
            <Link
              href="/events"
              className="brand-link text-sm font-medium underline"
            >
              ← Back to all events
            </Link>
          </div>

          <div className="grid gap-10 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              {event.bannerImageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={event.bannerImageUrl}
                  alt={`${event.title} banner`}
                  className="aspect-[16/9] w-full rounded-lg bg-slate-100 object-contain"
                />
              ) : (
                <ImagePlaceholder
                  label={`Event Banner — ${event.title}`}
                  aspectClass="aspect-[16/9]"
                />
              )}

              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  variant={
                    event.status === "published"
                      ? "teal"
                      : event.status === "cancelled"
                        ? "amber"
                        : "neutral"
                  }
                >
                  {event.status}
                </Badge>
                <Badge variant="neutral">{event.category}</Badge>
              </div>

              <div>
                <h2 className="text-xl font-bold text-navy-900">Session Overview</h2>
                <p className="mt-3 whitespace-pre-line text-base leading-relaxed text-slate-700">
                  {event.fullDetails}
                </p>
              </div>
            </div>

            <aside className="space-y-6 lg:col-span-5">
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-6">
                <h2 className="text-lg font-bold text-navy-900">
                  Event Details
                </h2>

                <dl className="mt-5 space-y-3 border-t border-slate-200 pt-5 text-sm">
                  <div>
                    <dt className="font-semibold text-navy-900">Date</dt>
                    <dd className="mt-0.5 text-slate-600">{event.eventDate ?? "TBA"}</dd>
                  </div>
                  {event.startTime ? (
                    <div>
                      <dt className="font-semibold text-navy-900">Time</dt>
                      <dd className="mt-0.5 text-slate-600">
                        {event.startTime}
                        {event.endTime ? ` – ${event.endTime}` : ""}
                      </dd>
                    </div>
                  ) : null}
                  <div>
                    <dt className="font-semibold text-navy-900">Location / Venue</dt>
                    <dd className="mt-0.5 text-slate-600">{event.venue}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-navy-900">Target Audience</dt>
                    <dd className="mt-0.5 text-slate-600">{event.targetAudience}</dd>
                  </div>
                  {event.capacity ? (
                    <div>
                      <dt className="font-semibold text-navy-900">Capacity</dt>
                      <dd className="mt-0.5 text-slate-600">{event.capacity} seats</dd>
                    </div>
                  ) : null}
                  <div>
                    <dt className="font-semibold text-navy-900">Cost</dt>
                    <dd className="mt-0.5 font-medium text-teal-800">
                      Free for participating students
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="rounded-lg border border-slate-200 bg-slate-50 p-6">
                <h2 className="text-lg font-bold text-navy-900">
                  Student Registration
                </h2>
                <div className="mt-4">
                  {canRegister ? (
                    <EventRegistrationForm
                      eventId={event.id}
                      eventTitle={event.title}
                      customFields={event.customFields}
                    />
                  ) : (
                    <div className="space-y-4">
                      <StateNotice
                        variant="empty"
                        title={
                          event.status === "cancelled"
                            ? "Event Cancelled"
                            : event.status === "completed"
                              ? "Event Completed"
                              : opensFuture
                                ? "Registration Opens Soon"
                                : closesPast
                                  ? "Registration Closed"
                                  : "Registration Currently Disabled"
                        }
                        description="Online registration is unavailable for this event at this time."
                      />
                      <Button href="/contact" variant="outline" size="md" className="w-full">
                        Contact Coordinators
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </aside>
          </div>
        </Container>
      </section>
    </>
  );
}

export default function EventDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <Container className="py-16">
          <StateNotice
            variant="loading"
            title="Loading event details..."
            description="Fetching event information."
          />
        </Container>
      }
    >
      <EventDetailView params={params} />
    </Suspense>
  );
}
