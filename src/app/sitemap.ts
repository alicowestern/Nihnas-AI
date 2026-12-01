import type { MetadataRoute } from "next";
import {
  allPublicNavItems,
  sampleAnnouncements,
  sampleEvents,
} from "@/data/siteContent";

const SITE_URL = "https://nihnas-ai.org";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages: MetadataRoute.Sitemap = allPublicNavItems.map((item) => ({
    url: `${SITE_URL}${item.href}`,
    changeFrequency: "weekly",
    priority: item.href === "/" ? 1 : 0.8,
  }));

  const eventPages: MetadataRoute.Sitemap = sampleEvents.map((event) => ({
    url: `${SITE_URL}/events/${event.slug}`,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  const announcementPages: MetadataRoute.Sitemap = sampleAnnouncements.map(
    (announcement) => ({
      url: `${SITE_URL}/announcements/${announcement.slug}`,
      changeFrequency: "weekly",
      priority: 0.7,
    })
  );

  return [...staticPages, ...eventPages, ...announcementPages];
}
