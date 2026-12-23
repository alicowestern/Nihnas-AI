import { NextResponse } from "next/server";
import { recordAuditLog } from "@/lib/audit";
import { canEditExistingContent, canSetContentStatus, hasCapability } from "@/lib/auth/permissions";
import { requireAdminApi } from "@/lib/auth/requireAdmin";
import { revalidatePublicContent } from "@/lib/cache/revalidatePublic";
import {
  adminAnnouncementSchema,
  adminEventSchema,
  adminGallerySchema,
  adminProgramSchema,
  adminResourceSchema,
  adminTeamMemberSchema,
  contentStatusSchema,
  eventStatusSchema,
  optionalSafeUrlSchema,
} from "@/lib/security/validation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { z } from "zod";

const adminPageSchema = z.object({
  id: z.string().uuid().optional(),
  slug: z.string().trim().min(2).max(120),
  title: z.string().trim().min(2).max(180),
  eyebrow: z.string().trim().max(120).nullable().optional(),
  summary: z.string().trim().min(5).max(1000),
  bodySections: z
    .array(z.object({ heading: z.string().trim().max(180), body: z.string().trim().max(4000) }))
    .default([]),
  status: contentStatusSchema.default("draft"),
});

const adminPartnerSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(2).max(160),
  partnerType: z.string().trim().min(2).max(120),
  description: z.string().trim().max(800).nullable().optional(),
  websiteUrl: optionalSafeUrlSchema.nullable().optional(),
  logoPath: z.string().trim().max(400).nullable().optional(),
  displayOrder: z.number().int().min(1).max(100).default(1),
  status: contentStatusSchema.default("draft"),
});

const ENTITY_TABLE_MAP = {
  pages: "site_pages",
  programs: "programs",
  events: "events",
  announcements: "announcements",
  team: "team_members",
  resources: "resources",
  gallery: "gallery_items",
  partners: "partners",
} as const;

type EntityKind = keyof typeof ENTITY_TABLE_MAP;

const ENTITY_PATHS_MAP: Record<EntityKind, string[]> = {
  pages: ["/", "/about"],
  programs: ["/", "/programs"],
  events: ["/", "/events", "/events/[slug]", "/sitemap.xml"],
  announcements: ["/", "/announcements", "/announcements/[slug]", "/sitemap.xml"],
  team: ["/", "/team"],
  resources: ["/resources"],
  gallery: ["/gallery"],
  partners: ["/", "/partnerships"],
};

// team_members and partners have no published_at column.
const KINDS_WITHOUT_PUBLISHED_AT: ReadonlySet<EntityKind> = new Set(["team", "partners"]);

/** Loads the workflow state needed to authorize an update and keep its first publish date. */
async function loadCurrentRow(
  supabase: NonNullable<Awaited<ReturnType<typeof createSupabaseServerClient>>>,
  kind: EntityKind,
  id: string
): Promise<{ status: string; published_at?: string | null } | null> {
  const { data, error } = await supabase
    .from(ENTITY_TABLE_MAP[kind])
    .select(KINDS_WITHOUT_PUBLISHED_AT.has(kind) ? "status" : "status, published_at")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data as { status: string; published_at?: string | null } | null;
}

function publishedAtPatch(
  kind: EntityKind,
  nextStatus: string,
  current?: { published_at?: string | null }
) {
  if (KINDS_WITHOUT_PUBLISHED_AT.has(kind) || nextStatus !== "published" || current?.published_at) {
    return {};
  }
  return { published_at: new Date().toISOString() };
}

const LIVE_CONTENT_ERROR =
  "Content Editors cannot change published or archived items. Ask an Administrator or the Founder.";

function revalidateEntity(kind: EntityKind) {
  const tags = kind === "pages" ? [kind, "site-settings"] : [kind];
  revalidatePublicContent(tags, ENTITY_PATHS_MAP[kind]);
}

export async function GET(request: Request) {
  const auth = await requireAdminApi("edit_content");
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const kind = searchParams.get("entity") as EntityKind | null;
  if (!kind || !(kind in ENTITY_TABLE_MAP)) {
    return NextResponse.json({ error: "Invalid entity type." }, { status: 400 });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database not configured." }, { status: 503 });
  }

  const table = ENTITY_TABLE_MAP[kind];
  const { data, error } = await supabase
    .from(table)
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ items: data ?? [] });
}

export async function POST(request: Request) {
  return handleUpsert(request, "create");
}

export async function PATCH(request: Request) {
  return handleUpsert(request, "update");
}

async function handleUpsert(request: Request, mode: "create" | "update") {
  const auth = await requireAdminApi("edit_content");
  if (!auth.ok) return auth.response;

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const kind = (body as { entity?: string }).entity as EntityKind | undefined;
  const payload = (body as { data?: unknown }).data;
  const quickStatus = (body as { quickStatus?: { id?: string; status?: string } }).quickStatus;

  if (!kind || !(kind in ENTITY_TABLE_MAP)) {
    return NextResponse.json({ error: "Invalid entity type." }, { status: 400 });
  }

  if (kind === "partners" && !hasCapability(auth.admin.role, "publish_content")) {
    return NextResponse.json(
      { error: "Only Administrators or the Founder can manage partner records." },
      { status: 403 }
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database not configured." }, { status: 503 });
  }

  const table = ENTITY_TABLE_MAP[kind];

  if (mode === "update" && quickStatus) {
    const statusSchema = kind === "events" ? eventStatusSchema : contentStatusSchema;
    const quickParsed = z
      .object({ id: z.string().uuid(), status: statusSchema })
      .safeParse(quickStatus);
    if (!quickParsed.success) {
      return NextResponse.json({ error: "Invalid status update payload." }, { status: 400 });
    }
    if (!canSetContentStatus(auth.admin.role, quickParsed.data.status)) {
      return NextResponse.json(
        { error: "An Administrator or Founder must publish or archive content." },
        { status: 403 }
      );
    }

    const current = await loadCurrentRow(supabase, kind, quickParsed.data.id).catch(() => undefined);
    if (current === undefined) {
      return NextResponse.json({ error: "Unable to load the record." }, { status: 500 });
    }
    if (!current) {
      return NextResponse.json({ error: "Record not found." }, { status: 404 });
    }
    if (!canEditExistingContent(auth.admin.role, current.status)) {
      return NextResponse.json({ error: LIVE_CONTENT_ERROR }, { status: 403 });
    }

    const { data: updated, error } = await supabase
      .from(table)
      .update({
        status: quickParsed.data.status,
        updated_by: auth.admin.id,
        ...publishedAtPatch(kind, quickParsed.data.status, current),
      })
      .eq("id", quickParsed.data.id)
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    await recordAuditLog({
      actorId: auth.admin.id,
      actorEmail: auth.admin.email,
      actorRole: auth.admin.role,
      action: `status_${kind}`,
      entityType: table,
      entityId: updated.id,
      details: { status: quickParsed.data.status },
    });

    revalidateEntity(kind);
    return NextResponse.json({ item: updated });
  }
  let dbPayload: Record<string, unknown>;
  let recordId: string | undefined;
  let targetStatus: string = "draft";

  if (kind === "pages") {
    const parsed = adminPageSchema.safeParse(payload);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Validation failed." }, { status: 400 });
    }
    recordId = parsed.data.id;
    targetStatus = parsed.data.status;
    dbPayload = {
      slug: parsed.data.slug,
      title: parsed.data.title,
      eyebrow: parsed.data.eyebrow ?? null,
      summary: parsed.data.summary,
      body_sections: parsed.data.bodySections,
      status: parsed.data.status,
      updated_by: auth.admin.id,
    };
  } else if (kind === "programs") {
    const parsed = adminProgramSchema.safeParse(payload);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Validation failed." }, { status: 400 });
    }
    recordId = parsed.data.id;
    targetStatus = parsed.data.status;
    dbPayload = {
      slug: parsed.data.slug,
      theme_label: parsed.data.themeLabel,
      title: parsed.data.title,
      summary: parsed.data.summary,
      audience: parsed.data.audience,
      outcomes: parsed.data.outcomes,
      image_path: parsed.data.imagePath ?? null,
      display_order: parsed.data.displayOrder,
      status: parsed.data.status,
      updated_by: auth.admin.id,
    };
  } else if (kind === "events") {
    const parsed = adminEventSchema.safeParse(payload);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Validation failed." }, { status: 400 });
    }
    recordId = parsed.data.id;
    targetStatus = parsed.data.status;
    dbPayload = {
      slug: parsed.data.slug,
      title: parsed.data.title,
      description: parsed.data.description,
      full_details: parsed.data.fullDetails,
      category: parsed.data.category,
      banner_image_path: parsed.data.bannerImagePath ?? null,
      event_date: parsed.data.eventDate || null,
      start_time: parsed.data.startTime || null,
      end_time: parsed.data.endTime || null,
      venue: parsed.data.venue,
      target_audience: parsed.data.targetAudience,
      registration_opens_at: parsed.data.registrationOpensAt || null,
      registration_closes_at: parsed.data.registrationClosesAt || null,
      capacity: parsed.data.capacity ?? null,
      registration_enabled: parsed.data.registrationEnabled,
      custom_fields: parsed.data.customFields,
      status: parsed.data.status,
      updated_by: auth.admin.id,
      ...(mode === "create" ? { created_by: auth.admin.id } : {}),
    };
  } else if (kind === "announcements") {
    const parsed = adminAnnouncementSchema.safeParse(payload);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Validation failed." }, { status: 400 });
    }
    recordId = parsed.data.id;
    targetStatus = parsed.data.status;
    dbPayload = {
      slug: parsed.data.slug,
      title: parsed.data.title,
      summary: parsed.data.summary,
      body: parsed.data.body,
      category: parsed.data.category,
      image_path: parsed.data.imagePath ?? null,
      attachment_path: parsed.data.attachmentPath ?? null,
      attachment_name: parsed.data.attachmentName ?? null,
      location: parsed.data.location ?? null,
      ...(parsed.data.relatedEventId !== undefined
        ? { related_event_id: parsed.data.relatedEventId }
        : {}),
      registration_link: parsed.data.registrationLink ?? null,
      status: parsed.data.status,
      updated_by: auth.admin.id,
      ...(mode === "create" ? { created_by: auth.admin.id } : {}),
    };
  } else if (kind === "team") {
    const parsed = adminTeamMemberSchema.safeParse(payload);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Validation failed." }, { status: 400 });
    }
    recordId = parsed.data.id;
    targetStatus = parsed.data.status;
    dbPayload = {
      full_name: parsed.data.fullName,
      role_title: parsed.data.roleTitle,
      short_bio: parsed.data.shortBio,
      photo_path: parsed.data.photoPath ?? null,
      skills: parsed.data.skills,
      social_links: parsed.data.socialLinks,
      display_order: parsed.data.displayOrder,
      status: parsed.data.status,
      updated_by: auth.admin.id,
    };
  } else if (kind === "resources") {
    const parsed = adminResourceSchema.safeParse(payload);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Validation failed." }, { status: 400 });
    }
    recordId = parsed.data.id;
    targetStatus = parsed.data.status;
    dbPayload = {
      title: parsed.data.title,
      description: parsed.data.description,
      theme_category: parsed.data.themeCategory,
      resource_type: parsed.data.resourceType,
      audience: parsed.data.audience,
      file_path: parsed.data.filePath ?? null,
      external_url: parsed.data.externalUrl ?? null,
      status: parsed.data.status,
      updated_by: auth.admin.id,
    };
  } else if (kind === "gallery") {
    const parsed = adminGallerySchema.safeParse(payload);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Validation failed." }, { status: 400 });
    }
    recordId = parsed.data.id;
    targetStatus = parsed.data.status;
    dbPayload = {
      title: parsed.data.title,
      caption: parsed.data.caption,
      media_type: parsed.data.mediaType,
      media_path: parsed.data.mediaPath ?? null,
      external_video_url: parsed.data.externalVideoUrl ?? null,
      activity_date: parsed.data.activityDate || null,
      location: parsed.data.location ?? null,
      status: parsed.data.status,
      updated_by: auth.admin.id,
    };
  } else {
    const parsed = adminPartnerSchema.safeParse(payload);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Validation failed." }, { status: 400 });
    }
    recordId = parsed.data.id;
    targetStatus = parsed.data.status;
    dbPayload = {
      name: parsed.data.name,
      partner_type: parsed.data.partnerType,
      description: parsed.data.description ?? null,
      website_url: parsed.data.websiteUrl ?? null,
      logo_path: parsed.data.logoPath ?? null,
      display_order: parsed.data.displayOrder,
      status: parsed.data.status,
      updated_by: auth.admin.id,
    };
  }

  if (
    !canSetContentStatus(
      auth.admin.role,
      targetStatus as "draft" | "pending_review" | "published" | "archived"
    )
  ) {
    return NextResponse.json(
      {
        error:
          "Content Editors can only save Draft or Pending Review items. An Administrator or Founder must publish or archive.",
      },
      { status: 403 }
    );
  }

  if (mode === "update") {
    if (!recordId) {
      return NextResponse.json({ error: "Record ID is required for update." }, { status: 400 });
    }
    const current = await loadCurrentRow(supabase, kind, recordId).catch(() => undefined);
    if (current === undefined) {
      return NextResponse.json({ error: "Unable to load the record." }, { status: 500 });
    }
    if (!current) {
      return NextResponse.json({ error: "Record not found." }, { status: 404 });
    }
    if (!canEditExistingContent(auth.admin.role, current.status)) {
      return NextResponse.json({ error: LIVE_CONTENT_ERROR }, { status: 403 });
    }

    const { data: updated, error } = await supabase
      .from(table)
      .update({ ...dbPayload, ...publishedAtPatch(kind, targetStatus, current) })
      .eq("id", recordId)
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    await recordAuditLog({
      actorId: auth.admin.id,
      actorEmail: auth.admin.email,
      actorRole: auth.admin.role,
      action: `update_${kind}`,
      entityType: table,
      entityId: updated.id,
      details: { status: targetStatus },
    });

    revalidateEntity(kind);
    return NextResponse.json({ item: updated });
  }

  const { data: created, error } = await supabase
    .from(table)
    .insert({ ...dbPayload, ...publishedAtPatch(kind, targetStatus) })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  await recordAuditLog({
    actorId: auth.admin.id,
    actorEmail: auth.admin.email,
    actorRole: auth.admin.role,
    action: `create_${kind}`,
    entityType: table,
    entityId: created.id,
    details: { status: targetStatus },
  });

  revalidateEntity(kind);
  return NextResponse.json({ item: created }, { status: 201 });
}

export async function DELETE(request: Request) {
  const auth = await requireAdminApi("archive_or_delete_content");
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const kind = searchParams.get("entity") as EntityKind | null;
  const id = searchParams.get("id");

  if (!kind || !(kind in ENTITY_TABLE_MAP) || !id) {
    return NextResponse.json({ error: "Missing entity or id." }, { status: 400 });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database not configured." }, { status: 503 });
  }

  const table = ENTITY_TABLE_MAP[kind];

  // Safe archiving behavior by default; hard delete only when `?hard=true` and safe.
  const hard = searchParams.get("hard") === "true";
  if (hard) {
    const { error } = await supabase.from(table).delete().eq("id", id);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
  } else {
    const { error } = await supabase
      .from(table)
      .update({ status: "archived", updated_by: auth.admin.id })
      .eq("id", id);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
  }

  await recordAuditLog({
    actorId: auth.admin.id,
    actorEmail: auth.admin.email,
    actorRole: auth.admin.role,
    action: hard ? `delete_${kind}` : `archive_${kind}`,
    entityType: table,
    entityId: id,
  });

  revalidateEntity(kind);
  return NextResponse.json({ ok: true });
}
