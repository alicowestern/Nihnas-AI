import { NextResponse } from "next/server";
import { z } from "zod";
import { recordAuditLog } from "@/lib/audit";
import {
  type AdminRole,
  hasCapability,
  validateAdminUserChange,
} from "@/lib/auth/permissions";
import { requireAdminApi } from "@/lib/auth/requireAdmin";
import { revalidatePublicContent } from "@/lib/cache/revalidatePublic";
import {
  adminRoleSchema,
  adminSiteSettingsSchema,
} from "@/lib/security/validation";
import {
  createSupabaseAdminClient,
  createSupabaseServerClient,
} from "@/lib/supabase/server";

const createAdminUserSchema = z.object({
  email: z.string().trim().email(),
  fullName: z.string().trim().min(2).max(120),
  role: z.enum(["administrator", "content_editor"]),
  temporaryPassword: z.string().min(12, "Temporary password must be at least 12 characters."),
});

const updateAdminUserSchema = z.object({
  id: z.string().uuid(),
  role: adminRoleSchema.optional(),
  isActive: z.boolean().optional(),
  fullName: z.string().trim().min(2).max(120).optional(),
});

export async function GET() {
  const auth = await requireAdminApi("view_dashboard");
  if (!auth.ok) return auth.response;

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database not configured." }, { status: 503 });
  }

  const { data: settings, error: settingsError } = await supabase
    .from("site_settings")
    .select("*")
    .eq("id", "default")
    .maybeSingle();

  let adminUsers: unknown[] = [];
  let usersError: { message: string } | null = null;
  if (hasCapability(auth.admin.role, "manage_users")) {
    const { data: users, error } = await supabase
      .from("admin_users")
      .select("id, email, full_name, role, is_active, created_at")
      .order("created_at", { ascending: true });
    adminUsers = users ?? [];
    usersError = error;
  }

  const queryError = settingsError ?? usersError;
  if (queryError) {
    return NextResponse.json({ error: queryError.message }, { status: 500 });
  }

  return NextResponse.json({
    settings,
    adminUsers,
    canManageUsers: hasCapability(auth.admin.role, "manage_users"),
    canEditSettings: hasCapability(auth.admin.role, "publish_content"),
  });
}

export async function PATCH(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const section = typeof body?.section === "string" ? body.section : undefined;

  if (section === "site_settings") {
    const auth = await requireAdminApi("publish_content");
    if (!auth.ok) return auth.response;

    const parsed = adminSiteSettingsSchema.safeParse(body?.data);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid site settings." },
        { status: 400 }
      );
    }

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json({ error: "Database not configured." }, { status: 503 });
    }

    const { data, error } = await supabase
      .from("site_settings")
      .update({
        organization_name: parsed.data.organizationName,
        tagline: parsed.data.tagline,
        subtitle: parsed.data.subtitle,
        location: parsed.data.location,
        expansion_note: parsed.data.expansionNote,
        educational_notice: parsed.data.educationalNotice,
        official_email: parsed.data.officialEmail,
        official_phone: parsed.data.officialPhone ?? null,
        logo_path: parsed.data.logoPath ?? null,
        hero_eyebrow: parsed.data.heroEyebrow,
        hero_headline: parsed.data.heroHeadline,
        hero_supporting_text: parsed.data.heroSupportingText,
        hero_image_path: parsed.data.heroImagePath ?? null,
        updated_by: auth.admin.id,
      })
      .eq("id", "default")
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    await recordAuditLog({
      actorId: auth.admin.id,
      actorEmail: auth.admin.email,
      actorRole: auth.admin.role,
      action: "update_site_settings",
      entityType: "site_settings",
      entityId: "default",
    });

    revalidatePublicContent(["site-settings"], ["/", "/about", "/contact", "/team"]);
    return NextResponse.json({ settings: data });
  }

  if (section === "admin_user") {
    const auth = await requireAdminApi("manage_users");
    if (!auth.ok) return auth.response;

    const parsed = updateAdminUserSchema.safeParse(body?.data);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid user update." },
        { status: 400 }
      );
    }

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json({ error: "Database not configured." }, { status: 503 });
    }

    const { data: targetUser } = await supabase
      .from("admin_users")
      .select("id, email, role, is_active")
      .eq("id", parsed.data.id)
      .maybeSingle();

    if (!targetUser) {
      return NextResponse.json({ error: "Admin user not found." }, { status: 404 });
    }

    const guard = validateAdminUserChange({
      actorRole: auth.admin.role,
      targetCurrentRole: targetUser.role as AdminRole,
      targetNextRole: parsed.data.role,
      targetNextActive: parsed.data.isActive,
    });

    if (!guard.allowed) {
      return NextResponse.json({ error: guard.reason }, { status: 403 });
    }

    const { data: updated, error } = await supabase
      .from("admin_users")
      .update({
        ...(parsed.data.role ? { role: parsed.data.role } : {}),
        ...(typeof parsed.data.isActive === "boolean"
          ? { is_active: parsed.data.isActive }
          : {}),
        ...(parsed.data.fullName ? { full_name: parsed.data.fullName } : {}),
      })
      .eq("id", parsed.data.id)
      .select("id, email, full_name, role, is_active, created_at")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    await recordAuditLog({
      actorId: auth.admin.id,
      actorEmail: auth.admin.email,
      actorRole: auth.admin.role,
      action: "update_admin_user",
      entityType: "admin_users",
      entityId: updated.id,
      details: {
        targetEmail: updated.email,
        role: updated.role,
        isActive: updated.is_active,
      },
    });

    return NextResponse.json({ user: updated });
  }

  return NextResponse.json({ error: "Invalid section." }, { status: 400 });
}

export async function POST(request: Request) {
  const auth = await requireAdminApi("manage_users");
  if (!auth.ok) return auth.response;

  const body = await request.json().catch(() => null);
  const parsed = createAdminUserSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid user details." },
      { status: 400 }
    );
  }

  const adminClient = createSupabaseAdminClient();
  if (!adminClient) {
    return NextResponse.json(
      { error: "Service role client is not configured." },
      { status: 503 }
    );
  }

  const email = parsed.data.email.toLowerCase();
  const { data: createdAuth, error: authErr } =
    await adminClient.auth.admin.createUser({
      email,
      password: parsed.data.temporaryPassword,
      email_confirm: true,
      user_metadata: { full_name: parsed.data.fullName },
    });

  if (authErr || !createdAuth.user) {
    return NextResponse.json(
      { error: authErr?.message ?? "Failed to create auth account." },
      { status: 400 }
    );
  }

  const { data: insertedProfile, error: profileErr } = await adminClient
    .from("admin_users")
    .insert({
      id: createdAuth.user.id,
      email,
      full_name: parsed.data.fullName,
      role: parsed.data.role,
      is_active: true,
      created_by: auth.admin.id,
    })
    .select("id, email, full_name, role, is_active, created_at")
    .single();

  if (profileErr) {
    const { error: cleanupError } = await adminClient.auth.admin.deleteUser(
      createdAuth.user.id
    );
    return NextResponse.json(
      {
        error: cleanupError
          ? "Admin profile creation failed, and the temporary auth account could not be removed. Contact the system administrator."
          : profileErr.message,
      },
      { status: cleanupError ? 500 : 400 }
    );
  }

  await recordAuditLog({
    actorId: auth.admin.id,
    actorEmail: auth.admin.email,
    actorRole: auth.admin.role,
    action: "create_admin_user",
    entityType: "admin_users",
    entityId: insertedProfile.id,
    details: { targetEmail: email, role: parsed.data.role },
  });

  return NextResponse.json({ user: insertedProfile }, { status: 201 });
}

export async function DELETE(request: Request) {
  const auth = await requireAdminApi("manage_users");
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "User id is required." }, { status: 400 });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database not configured." }, { status: 503 });
  }

  const { data: targetUser } = await supabase
    .from("admin_users")
    .select("id, email, role")
    .eq("id", id)
    .maybeSingle();

  if (!targetUser) {
    return NextResponse.json({ error: "Admin user not found." }, { status: 404 });
  }

  const guard = validateAdminUserChange({
    actorRole: auth.admin.role,
    targetCurrentRole: targetUser.role as AdminRole,
    isDelete: true,
  });

  if (!guard.allowed) {
    return NextResponse.json({ error: guard.reason }, { status: 403 });
  }

  const adminClient = createSupabaseAdminClient();
  if (!adminClient) {
    return NextResponse.json({ error: "Service role client not configured." }, { status: 503 });
  }

  const { error } = await adminClient.auth.admin.deleteUser(id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  await recordAuditLog({
    actorId: auth.admin.id,
    actorEmail: auth.admin.email,
    actorRole: auth.admin.role,
    action: "delete_admin_user",
    entityType: "admin_users",
    entityId: id,
    details: { targetEmail: targetUser.email },
  });

  return NextResponse.json({ ok: true });
}
