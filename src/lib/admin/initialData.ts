import "server-only";

import { EMPTY_REPORT_SUMMARY, loadSchoolsAndReports } from "@/lib/admin/reports";
import { hasCapability, type AdminRole } from "@/lib/auth/permissions";
import { fetchAllRows } from "@/lib/supabase/fetchAllRows";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type AdminContentEntity =
  | "pages"
  | "programs"
  | "events"
  | "announcements"
  | "team"
  | "resources"
  | "gallery"
  | "partners";

const ENTITY_TABLE_MAP: Record<AdminContentEntity, string> = {
  pages: "site_pages",
  programs: "programs",
  events: "events",
  announcements: "announcements",
  team: "team_members",
  resources: "resources",
  gallery: "gallery_items",
  partners: "partners",
};

export async function fetchAdminContentItems(entity: AdminContentEntity) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return undefined;

  const { data, error } = await supabase
    .from(ENTITY_TABLE_MAP[entity])
    .select("*")
    .order("created_at", { ascending: false });

  return error ? undefined : data ?? [];
}

export async function fetchAdminRecognitions() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return undefined;

  const { data, error } = await supabase
    .from("school_recognitions")
    .select("*")
    .order("received_date", { ascending: false });

  return error ? undefined : data ?? [];
}

export async function fetchAdminRegistrations() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return undefined;

  const { data, error } = await fetchAllRows((from, to) =>
    supabase
      .from("event_registrations")
      .select("*, events(title, slug, custom_fields)")
      .order("created_at", { ascending: false })
      .order("id")
      .range(from, to)
  );

  return error ? undefined : data ?? [];
}

export async function fetchAdminSchoolRecords() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return undefined;

  const { data, error } = await supabase
    .from("schools_activity_records")
    .select("*")
    .order("session_date", { ascending: false });

  return error ? undefined : data ?? [];
}

export async function fetchAdminSchoolsAndReports() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      schools: [],
      impactMetrics: [],
      summary: EMPTY_REPORT_SUMMARY,
      error: "Database not configured.",
    };
  }
  return loadSchoolsAndReports(supabase);
}

export async function fetchAdminSettingsBundle(adminRole: AdminRole) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      settings: null,
      adminUsers: [],
      messages: [],
      canManageUsers: hasCapability(adminRole, "manage_users"),
      canEditSettings: hasCapability(adminRole, "publish_content"),
      error: "Database not configured.",
    };
  }

  const canManageUsers = hasCapability(adminRole, "manage_users");
  const canEditSettings = hasCapability(adminRole, "publish_content");
  const canViewMessages = adminRole !== "content_editor";

  const [settingsRes, usersRes, messagesRes] = await Promise.all([
    supabase.from("site_settings").select("*").eq("id", "default").maybeSingle(),
    canManageUsers
      ? supabase
          .from("admin_users")
          .select("id, email, full_name, role, is_active, created_at")
          .order("created_at", { ascending: true })
      : Promise.resolve({ data: [], error: null }),
    canViewMessages
      ? supabase
          .from("contact_messages")
          .select("*")
          .order("created_at", { ascending: false })
      : Promise.resolve({ data: [], error: null }),
  ]);

  const queryError = [settingsRes.error, usersRes.error, messagesRes.error].find(Boolean);
  if (queryError) {
    return {
      settings: null,
      adminUsers: [],
      messages: [],
      canManageUsers,
      canEditSettings,
      error: queryError.message,
    };
  }

  return {
    settings: settingsRes.data ?? null,
    adminUsers: usersRes.data ?? [],
    messages: messagesRes.data ?? [],
    canManageUsers,
    canEditSettings,
    error: undefined,
  };
}

export async function fetchAdminAuditLogs() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return undefined;

  const { data, error } = await supabase
    .from("audit_logs")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(150);

  return error ? undefined : data ?? [];
}
