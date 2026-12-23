import "server-only";

import { unstable_cache } from "next/cache";
import {
  foundingTeam,
  heroContent,
  learningThemes,
  organizationInfo,
  pilotPlanSummary,
  officialSocialLinks,
} from "@/data/siteContent";
import { getPublicStorageUrl } from "@/lib/supabase/env";
import { createSupabasePublicClient } from "@/lib/supabase/server";

// Use a 30-minute fallback TTL to preserve free-tier cache write quotas;
// admin portal mutations still expire tags immediately via revalidateTag.
const PUBLIC_REVALIDATE_SECONDS = 1800;

/**
 * Throwing keeps a temporary database failure out of the cache, so visitors keep
 * seeing the last good page instead of an empty one for the full TTL.
 */
function throwQueryError(error: { message: string }): never {
  throw new Error(`Public content query failed: ${error.message}`);
}

function createCachedPublicQuery<T>(
  keyPart: string,
  tags: string[],
  fetcher: () => Promise<T>
): () => Promise<T> {
  return unstable_cache(fetcher, [keyPart], {
    tags: ["public-site", ...tags],
    revalidate: PUBLIC_REVALIDATE_SECONDS,
  });
}

export interface PublicSiteSettings {
  organizationName: string;
  tagline: string;
  subtitle: string;
  location: string;
  expansionNote: string;
  educationalNotice: string;
  officialEmail: string;
  officialPhone: string | null;
  socialLinks: { label: string; url: string }[];
  logoUrl: string | null;
  heroEyebrow: string;
  heroHeadline: string;
  heroSupportingText: string;
  heroImageUrl: string | null;
  pilotPlanItems: { label: string; value: string; detail: string }[];
  isDatabaseConnected: boolean;
}

export interface PublicProgram {
  id: string;
  slug: string;
  themeLabel: string;
  title: string;
  summary: string;
  audience: string;
  outcomes: string[];
  imageUrl: string | null;
}

export interface CustomEventField {
  id: string;
  label: string;
  type: "text" | "textarea" | "select";
  required: boolean;
  options?: string[];
}

export interface PublicEvent {
  id: string;
  slug: string;
  title: string;
  description: string;
  fullDetails: string;
  category: string;
  bannerImageUrl: string | null;
  eventDate: string | null;
  startTime: string | null;
  endTime: string | null;
  venue: string;
  targetAudience: string;
  registrationOpensAt: string | null;
  registrationClosesAt: string | null;
  capacity: number | null;
  registrationEnabled: boolean;
  customFields: CustomEventField[];
  status: "published" | "completed" | "cancelled";
}

export interface PublicAnnouncement {
  id: string;
  slug: string;
  title: string;
  summary: string;
  body: string;
  category: string;
  imageUrl: string | null;
  attachmentName: string | null;
  attachmentUrl: string | null;
  location: string | null;
  publishedAt: string | null;
  relatedEventSlug: string | null;
  registrationLink: string | null;
}

export interface PublicTeamProfile {
  id: string;
  fullName: string;
  roleTitle: string;
  shortBio: string;
  photoUrl: string | null;
  skills: string[];
  socialLinks: { platform: string; url: string }[];
}

export interface PublicResource {
  id: string;
  title: string;
  description: string;
  themeCategory: string;
  resourceType: string;
  audience: string;
  fileUrl: string | null;
  externalUrl: string | null;
}

export interface PublicGalleryItem {
  id: string;
  title: string;
  caption: string;
  mediaType: "photo" | "video";
  mediaUrl: string | null;
  externalVideoUrl: string | null;
  activityDate: string | null;
  location: string | null;
}

export interface PublicPartner {
  id: string;
  name: string;
  partnerType: string;
  description: string | null;
  websiteUrl: string | null;
  logoUrl: string | null;
}

export interface PublicVerifiedMetric {
  id: string;
  metricKey: string;
  label: string;
  recordedValue: string;
  targetValue: string | null;
  notes: string | null;
}

export interface PublicRecognition {
  id: string;
  title: string;
  issuingSchoolOrOrg: string;
  recognitionType: string;
  receivedDate: string;
  relatedSessionOrProgram: string | null;
  description: string;
  documentUrl: string | null;
  documentMimeType: string | null;
}

function getDefaultSettings(isDatabaseConnected: boolean): PublicSiteSettings {
  return {
    organizationName: organizationInfo.name,
    tagline: organizationInfo.tagline,
    subtitle: organizationInfo.subtitle,
    location: organizationInfo.location,
    expansionNote: organizationInfo.expansionNote,
    educationalNotice: organizationInfo.educationalNotice,
    officialEmail: organizationInfo.email,
    officialPhone: null,
    socialLinks: [...officialSocialLinks],
    logoUrl: "/logo.png",
    heroEyebrow: heroContent.eyebrow,
    heroHeadline: heroContent.headline,
    heroSupportingText: heroContent.supportingText,
    heroImageUrl: null,
    pilotPlanItems: [...pilotPlanSummary.items],
    isDatabaseConnected,
  };
}

export const getPublicSiteSettings = createCachedPublicQuery(
  "public-site-settings",
  ["site-settings"],
  async (): Promise<PublicSiteSettings> => {
    const supabase = createSupabasePublicClient();
    if (!supabase) return getDefaultSettings(false);

  const { data, error } = await supabase
    .from("site_settings")
    .select("*")
    .eq("id", "default")
    .maybeSingle();

  if (error) throwQueryError(error);
  if (!data) {
    return getDefaultSettings(true);
  }

  return {
    organizationName: data.organization_name,
    tagline: data.tagline,
    subtitle: data.subtitle,
    location: data.location,
    expansionNote: data.expansion_note,
    educationalNotice: data.educational_notice,
    officialEmail: data.official_email,
    officialPhone: data.official_phone,
    socialLinks: [
      ...(Array.isArray(data.social_links)
        ? data.social_links.filter(
            (link: unknown): link is { label: string; url: string } =>
              typeof link === "object" &&
              link !== null &&
              "label" in link &&
              typeof link.label === "string" &&
              "url" in link &&
              typeof link.url === "string" &&
              Boolean(link.url.trim()) &&
              !officialSocialLinks.some((official) => official.url === link.url)
          )
        : []),
      ...officialSocialLinks,
    ],
    logoUrl: getPublicStorageUrl("public-media", data.logo_path) ?? "/logo.png",
    heroEyebrow: data.hero_eyebrow,
    heroHeadline: data.hero_headline,
    heroSupportingText: data.hero_supporting_text,
    heroImageUrl: getPublicStorageUrl("public-media", data.hero_image_path),
    pilotPlanItems: Array.isArray(data.pilot_plan_items)
      ? data.pilot_plan_items
      : [...pilotPlanSummary.items],
    isDatabaseConnected: true,
  };
});

export interface PublicPage {
  title: string;
  eyebrow: string | null;
  summary: string;
  sections: { heading: string; body: string }[];
}

/** Admin-edited About page, or null when none is published. */
export const getPublishedAboutPage = createCachedPublicQuery(
  "published-page-about",
  ["pages"],
  async (): Promise<PublicPage | null> => {
    const supabase = createSupabasePublicClient();
    if (!supabase) return null;

    const { data, error } = await supabase
      .from("site_pages")
      .select("title, eyebrow, summary, body_sections")
      .eq("slug", "about")
      .eq("status", "published")
      .maybeSingle();

    if (error) throwQueryError(error);
    if (!data) return null;

    return {
      title: data.title,
      eyebrow: data.eyebrow,
      summary: data.summary,
      sections: Array.isArray(data.body_sections) ? data.body_sections : [],
    };
  }
);

export const getPublishedPrograms = createCachedPublicQuery(
  "published-programs",
  ["programs"],
  async (): Promise<PublicProgram[]> => {
    const supabase = createSupabasePublicClient();
  if (!supabase) {
    return learningThemes.map((t) => ({
      id: t.id,
      slug: t.id,
      themeLabel: t.number,
      title: t.title,
      summary: t.summary,
      audience: t.audience,
      outcomes: t.studentOutcomes,
      imageUrl: t.imageUrl,
    }));
  }

  const { data, error } = await supabase
    .from("programs")
    .select("*")
    .eq("status", "published")
    .order("display_order", { ascending: true });

  if (error) throwQueryError(error);

  return data.map((row) => {
    const fallbackTheme = learningThemes.find(
      (t) =>
        t.id === row.slug ||
        t.number.toLowerCase() === String(row.theme_label).toLowerCase()
    );
    return {
      id: row.id,
      slug: row.slug,
      themeLabel: row.theme_label,
      title: row.title,
      summary: row.summary,
      audience: row.audience,
      outcomes: Array.isArray(row.outcomes) ? row.outcomes : [],
      imageUrl:
        getPublicStorageUrl("public-media", row.image_path) ??
        fallbackTheme?.imageUrl ??
        null,
    };
  });
});

export const getPublishedEvents = createCachedPublicQuery(
  "published-events",
  ["events"],
  async (): Promise<PublicEvent[]> => {
    const supabase = createSupabasePublicClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("events")
    .select("*")
    .in("status", ["published", "completed", "cancelled"])
    .order("event_date", { ascending: true, nullsFirst: false });

  if (error) throwQueryError(error);

  return data.map((row) => ({
    id: row.id,
    slug: row.slug,
    title: row.title,
    description: row.description,
    fullDetails: row.full_details,
    category: row.category,
    bannerImageUrl: getPublicStorageUrl("public-media", row.banner_image_path),
    eventDate: row.event_date,
    startTime: row.start_time,
    endTime: row.end_time,
    venue: row.venue,
    targetAudience: row.target_audience,
    registrationOpensAt: row.registration_opens_at,
    registrationClosesAt: row.registration_closes_at,
    capacity: row.capacity,
    registrationEnabled: Boolean(row.registration_enabled),
    customFields: Array.isArray(row.custom_fields) ? row.custom_fields : [],
    status: row.status,
  }));
});

export async function getPublishedEventBySlug(slug: string): Promise<PublicEvent | null> {
  return unstable_cache(
    async (): Promise<PublicEvent | null> => {
      const supabase = createSupabasePublicClient();
      if (!supabase) return null;

      const { data, error } = await supabase
        .from("events")
        .select("*")
        .eq("slug", slug)
        .in("status", ["published", "completed", "cancelled"])
        .maybeSingle();

      if (error) throwQueryError(error);
      if (!data) return null;

      return {
        id: data.id,
        slug: data.slug,
        title: data.title,
        description: data.description,
        fullDetails: data.full_details,
        category: data.category,
        bannerImageUrl: getPublicStorageUrl("public-media", data.banner_image_path),
        eventDate: data.event_date,
        startTime: data.start_time,
        endTime: data.end_time,
        venue: data.venue,
        targetAudience: data.target_audience,
        registrationOpensAt: data.registration_opens_at,
        registrationClosesAt: data.registration_closes_at,
        capacity: data.capacity,
        registrationEnabled: Boolean(data.registration_enabled),
        customFields: Array.isArray(data.custom_fields) ? data.custom_fields : [],
        status: data.status,
      };
    },
    ["published-event-by-slug", slug],
    {
      tags: ["public-site", "events", `event:${slug}`],
      revalidate: PUBLIC_REVALIDATE_SECONDS,
    }
  )();
}

export const getPublishedAnnouncements = createCachedPublicQuery(
  "published-announcements",
  ["announcements"],
  async (): Promise<PublicAnnouncement[]> => {
    const supabase = createSupabasePublicClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("announcements")
    .select("*, events(slug)")
    .eq("status", "published")
    .order("published_at", { ascending: false, nullsFirst: false });

  if (error) throwQueryError(error);

  return data.map((row) => {
    const related = row.events as { slug?: string } | null;
    return {
      id: row.id,
      slug: row.slug,
      title: row.title,
      summary: row.summary,
      body: row.body,
      category: row.category,
      imageUrl: getPublicStorageUrl("public-media", row.image_path),
      attachmentName: row.attachment_name,
      attachmentUrl: getPublicStorageUrl("public-media", row.attachment_path),
      location: row.location,
      publishedAt: row.published_at,
      relatedEventSlug: related?.slug ?? null,
      registrationLink: row.registration_link,
    };
  });
});

export async function getPublishedAnnouncementBySlug(
  slug: string
): Promise<PublicAnnouncement | null> {
  return unstable_cache(
    async (): Promise<PublicAnnouncement | null> => {
      const supabase = createSupabasePublicClient();
      if (!supabase) return null;

      const { data, error } = await supabase
        .from("announcements")
        .select("*, events(slug)")
        .eq("slug", slug)
        .eq("status", "published")
        .maybeSingle();

      if (error) throwQueryError(error);
      if (!data) return null;

      const related = data.events as { slug?: string } | null;
      return {
        id: data.id,
        slug: data.slug,
        title: data.title,
        summary: data.summary,
        body: data.body,
        category: data.category,
        imageUrl: getPublicStorageUrl("public-media", data.image_path),
        attachmentName: data.attachment_name,
        attachmentUrl: getPublicStorageUrl("public-media", data.attachment_path),
        location: data.location,
        publishedAt: data.published_at,
        relatedEventSlug: related?.slug ?? null,
        registrationLink: data.registration_link,
      };
    },
    ["published-announcement-by-slug", slug],
    {
      tags: ["public-site", "announcements", `announcement:${slug}`],
      revalidate: PUBLIC_REVALIDATE_SECONDS,
    }
  )();
}

export const getPublishedTeamProfiles = createCachedPublicQuery(
  "published-team-profiles",
  ["team"],
  async (): Promise<PublicTeamProfile[]> => {
    const supabase = createSupabasePublicClient();
  if (!supabase) {
    return foundingTeam.map((m) => ({
      id: m.id,
      fullName: m.fullName,
      roleTitle: m.roleTitle,
      shortBio: m.shortBio,
      photoUrl: m.photoUrl,
      skills: m.skills,
      socialLinks: m.socialLinks,
    }));
  }

  const { data, error } = await supabase
    .from("team_members")
    .select("*")
    .eq("status", "published")
    .order("display_order", { ascending: true })
    .limit(5);

  if (error) throwQueryError(error);

  return data.map((row) => {
    const fallbackMember = foundingTeam.find(
      (f) => f.fullName.toLowerCase() === String(row.full_name).toLowerCase()
    );
    return {
      id: row.id,
      fullName: row.full_name,
      roleTitle: row.role_title,
      shortBio: row.short_bio,
      photoUrl:
        getPublicStorageUrl("public-media", row.photo_path) ??
        fallbackMember?.photoUrl ??
        null,
      skills: Array.isArray(row.skills) ? row.skills : [],
      socialLinks: Array.isArray(row.social_links) ? row.social_links : [],
    };
  });
});

export const getPublishedResources = createCachedPublicQuery(
  "published-resources",
  ["resources"],
  async (): Promise<PublicResource[]> => {
    const supabase = createSupabasePublicClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("resources")
    .select("*")
    .eq("status", "published")
    .order("created_at", { ascending: false });

  if (error) throwQueryError(error);

  return data.map((row) => ({
    id: row.id,
    title: row.title,
    description: row.description,
    themeCategory: row.theme_category,
    resourceType: row.resource_type,
    audience: row.audience,
    fileUrl: getPublicStorageUrl("public-media", row.file_path),
    externalUrl: row.external_url,
  }));
});

export const getPublishedGalleryItems = createCachedPublicQuery(
  "published-gallery-items",
  ["gallery"],
  async (): Promise<PublicGalleryItem[]> => {
    const supabase = createSupabasePublicClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("gallery_items")
    .select("*")
    .eq("status", "published")
    .order("activity_date", { ascending: false, nullsFirst: false });

  if (error) throwQueryError(error);

  return data.map((row) => ({
    id: row.id,
    title: row.title,
    caption: row.caption,
    mediaType: row.media_type,
    mediaUrl: getPublicStorageUrl("public-media", row.media_path),
    externalVideoUrl: row.external_video_url,
    activityDate: row.activity_date,
    location: row.location,
  }));
});

export const getPublishedPartners = createCachedPublicQuery(
  "published-partners",
  ["partners"],
  async (): Promise<PublicPartner[]> => {
    const supabase = createSupabasePublicClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("partners")
    .select("*")
    .eq("status", "published")
    .order("display_order", { ascending: true });

  if (error) throwQueryError(error);

  return data.map((row) => ({
    id: row.id,
    name: row.name,
    partnerType: row.partner_type,
    description: row.description,
    websiteUrl: row.website_url,
    logoUrl: getPublicStorageUrl("public-media", row.logo_path),
  }));
});

export const getVerifiedImpactMetrics = createCachedPublicQuery(
  "verified-impact-metrics",
  ["impact-metrics"],
  async (): Promise<PublicVerifiedMetric[]> => {
    const supabase = createSupabasePublicClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("impact_metrics")
    .select("id, metric_key, label, recorded_value, target_value, notes")
    .eq("is_published", true)
    .not("verified_by", "is", null);

  if (error) throwQueryError(error);

  return data.map((row) => ({
    id: row.id,
    metricKey: row.metric_key,
    label: row.label,
    recordedValue: row.recorded_value,
    targetValue: row.target_value,
    notes: row.notes,
  }));
});

export const getPublishedRecognitions = createCachedPublicQuery(
  "published-recognitions",
  ["recognitions"],
  async (): Promise<PublicRecognition[]> => {
    const supabase = createSupabasePublicClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("school_recognitions")
    .select("*")
    .eq("status", "published")
    .order("received_date", { ascending: false });

  if (error) throwQueryError(error);

  return data.map((row) => ({
    id: row.id,
    title: row.title,
    issuingSchoolOrOrg: row.issuing_school_or_org,
    recognitionType: row.recognition_type,
    receivedDate: row.received_date,
    relatedSessionOrProgram: row.related_session_or_program,
    description: row.description,
    documentUrl: getPublicStorageUrl("public-media", row.document_path),
    documentMimeType: row.document_mime_type,
  }));
});
