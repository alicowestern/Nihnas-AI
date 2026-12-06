import type { MetadataRoute } from "next";
import { allPublicNavItems } from "@/data/siteContent";
import {
  getPublishedAnnouncements,
  getPublishedEvents,
} from "@/lib/data/publicQueries";
import { getSiteUrl } from "@/lib/siteUrl";

const SITE_URL = getSiteUrl().origin;

function parseLastModified(value?: string | null): Date | undefined {
  if (!value) return undefined;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [events, announcements] = await Promise.all([
    getPublishedEvents(),
    getPublishedAnnouncements(),
  ]);

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: `${SITE_URL}/`,
      changeFrequency: "weekly",
      priority: 1,
    },
    ...allPublicNavItems.map((item) => ({
      url: `${SITE_URL}${item.href}`,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    {
      url: `${SITE_URL}/privacy`,
      changeFrequency: "monthly",
      priority: 0.4,
    },
  ];

  const eventPages: MetadataRoute.Sitemap = events.map((event) => {
    const lastModified = parseLastModified(event.eventDate);
    return {
      url: `${SITE_URL}/events/${event.slug}`,
      ...(lastModified ? { lastModified } : {}),
      changeFrequency: "weekly",
      priority: 0.7,
    };
  });

  const announcementPages: MetadataRoute.Sitemap = announcements.map(
    (announcement) => {
      const lastModified = parseLastModified(announcement.publishedAt);
      return {
        url: `${SITE_URL}/announcements/${announcement.slug}`,
        ...(lastModified ? { lastModified } : {}),
        changeFrequency: "weekly",
        priority: 0.7,
      };
    }
  );

  return [...staticPages, ...eventPages, ...announcementPages];
}
