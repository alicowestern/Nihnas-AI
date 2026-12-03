import type { MetadataRoute } from "next";
import { allPublicNavItems } from "@/data/siteContent";
import {
  getPublishedAnnouncements,
  getPublishedEvents,
} from "@/lib/data/publicQueries";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://nihnas-ai.org").replace(/\/$/, "");

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [events, announcements] = await Promise.all([
    getPublishedEvents(),
    getPublishedAnnouncements(),
  ]);

  const staticPages: MetadataRoute.Sitemap = allPublicNavItems.map((item) => ({
    url: `${SITE_URL}${item.href}`,
    changeFrequency: "weekly",
    priority: item.href === "/" ? 1 : 0.8,
  }));

  const eventPages: MetadataRoute.Sitemap = events.map((event) => ({
    url: `${SITE_URL}/events/${event.slug}`,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  const announcementPages: MetadataRoute.Sitemap = announcements.map(
    (announcement) => ({
      url: `${SITE_URL}/announcements/${announcement.slug}`,
      changeFrequency: "weekly",
      priority: 0.7,
    })
  );

  return [...staticPages, ...eventPages, ...announcementPages];
}
