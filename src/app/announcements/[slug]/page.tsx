import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageBanner } from "@/components/layout/PageBanner";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { ImagePlaceholder } from "@/components/ui/ImagePlaceholder";
import { StateNotice } from "@/components/ui/StateNotice";
import { organizationInfo } from "@/data/siteContent";
import {
  getPublishedAnnouncementBySlug,
  getPublishedAnnouncements,
} from "@/lib/data/publicQueries";
import { createPageMetadata } from "@/lib/seo";

export async function generateStaticParams() {
  const announcements = await getPublishedAnnouncements();
  if (announcements.length === 0) {
    return [{ slug: "_placeholder" }];
  }
  return announcements.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = await getPublishedAnnouncementBySlug(slug);

  if (!item) {
    return {
      title: "Announcement Not Found",
      robots: { index: false, follow: false },
    };
  }

  return createPageMetadata({
    title: item.title,
    description: `${item.summary} — ${organizationInfo.name} (Nihnas AI)`,
    path: `/announcements/${item.slug}`,
    imageUrl: item.imageUrl,
    type: "article",
    keywords: [item.title, item.category, "Nihnas AI announcement"],
  });
}

async function AnnouncementDetailView({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = await getPublishedAnnouncementBySlug(slug);

  if (!item) {
    notFound();
  }

  return (
    <>
      <PageBanner
        eyebrow={item.category}
        title={item.title}
        description={item.summary}
      />

      <section className="bg-white py-14 sm:py-16">
        <Container>
          <div className="mb-6">
            <Link
              href="/announcements"
              className="brand-link text-sm font-medium underline"
            >
              ← Back to all announcements
            </Link>
          </div>

          <div className="grid gap-10 lg:grid-cols-12">
            <article className="space-y-6 lg:col-span-8">
              {item.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="aspect-[16/9] w-full rounded-lg bg-slate-100 object-contain"
                />
              ) : (
                <ImagePlaceholder
                  label={`Announcement Image — ${item.title}`}
                  aspectClass="aspect-[16/9]"
                />
              )}

              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="teal">{item.category}</Badge>
                {item.publishedAt ? (
                  <span className="text-xs text-slate-500">
                    Published {new Date(item.publishedAt).toLocaleDateString()}
                  </span>
                ) : null}
                {item.location ? (
                  <span className="text-xs text-slate-500">· {item.location}</span>
                ) : null}
              </div>

              <div className="whitespace-pre-line text-base leading-relaxed text-slate-700">
                {item.body}
              </div>
            </article>

            <aside className="space-y-6 lg:col-span-4">
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-6">
                <h2 className="text-base font-bold text-navy-900">Attachments</h2>
                {item.attachmentUrl ? (
                  <div className="mt-4">
                    <a
                      href={item.attachmentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="brand-link inline-flex items-center rounded-md border border-accent-600/35 bg-white px-4 py-2 text-sm font-semibold hover:bg-accent-50"
                    >
                      Download {item.attachmentName ?? "Attachment"} →
                    </a>
                  </div>
                ) : (
                  <p className="mt-3 text-sm text-slate-600">
                    No files attached to this announcement.
                  </p>
                )}
              </div>

              {item.relatedEventSlug || item.registrationLink ? (
                <div className="rounded-lg border border-teal-700/20 bg-teal-50 p-6">
                  <h2 className="text-base font-bold text-navy-900">
                    Related Session / Registration
                  </h2>
                  <p className="mt-2 text-sm text-slate-700">
                    View details or register for the linked event.
                  </p>
                  <div className="mt-4">
                    <Button
                      href={
                        item.relatedEventSlug
                          ? `/events/${item.relatedEventSlug}`
                          : item.registrationLink || "/events"
                      }
                      variant="secondary"
                      size="md"
                      className="w-full"
                    >
                      Open Event &amp; Registration
                    </Button>
                  </div>
                </div>
              ) : null}
            </aside>
          </div>
        </Container>
      </section>
    </>
  );
}

export default function AnnouncementDetailPage({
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
            title="Loading announcement..."
            description="Fetching announcement details."
          />
        </Container>
      }
    >
      <AnnouncementDetailView params={params} />
    </Suspense>
  );
}
