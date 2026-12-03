import { NextResponse } from "next/server";
import { z } from "zod";
import { recordAuditLog } from "@/lib/audit";
import { requireAdminApi } from "@/lib/auth/requireAdmin";
import { revalidatePublicContent } from "@/lib/cache/revalidatePublic";
import {
  adminImpactMetricSchema,
  adminSchoolRecordSchema,
} from "@/lib/security/validation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const contactStatusSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(["new", "reviewed", "archived"]),
  adminNotes: z.string().trim().max(500).optional(),
});

export async function GET(request: Request) {
  const auth = await requireAdminApi("manage_schools_reports");
  if (!auth.ok) return auth.response;

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database not configured." }, { status: 503 });
  }

  const { searchParams } = new URL(request.url);
  const view = searchParams.get("view") ?? "all";

  if (view === "messages") {
    const { data, error } = await supabase
      .from("contact_messages")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ messages: data ?? [] });
  }

  if (view === "schools") {
    const { data, error } = await supabase
      .from("schools_activity_records")
      .select("*")
      .order("session_date", { ascending: false });

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ schools: data ?? [] });
  }

  const [schoolsRes, metricsRes, regsRes, recognitionsRes] = await Promise.all([
    supabase
      .from("schools_activity_records")
      .select("*")
      .order("session_date", { ascending: false }),
    supabase
      .from("impact_metrics")
      .select("*")
      .order("created_at", { ascending: true }),
    supabase
      .from("event_registrations")
      .select("submission_status"),
    supabase
      .from("school_recognitions")
      .select("id, status"),
  ]);

  const queryError = [
    schoolsRes.error,
    metricsRes.error,
    regsRes.error,
    recognitionsRes.error,
  ].find(Boolean);
  if (queryError) {
    return NextResponse.json({ error: queryError.message }, { status: 500 });
  }

  const schools = schoolsRes.data ?? [];
  const activeSchools = schools.filter((s) => !s.is_archived);
  const uniqueSchoolsReached = new Set(
    activeSchools.map((s) => s.school_name.trim().toLowerCase())
  ).size;
  const totalAttendance = activeSchools.reduce(
    (sum, s) => sum + (Number(s.attendance_total) || 0),
    0
  );

  const registrations = regsRes.data ?? [];
  const regCounts = {
    total: registrations.length,
    pending: registrations.filter((r) => r.submission_status === "pending").length,
    approved: registrations.filter((r) => r.submission_status === "approved").length,
    waitlisted: registrations.filter((r) => r.submission_status === "waitlisted").length,
    rejected: registrations.filter((r) => r.submission_status === "rejected").length,
  };

  const publishedRecognitions = (recognitionsRes.data ?? []).filter(
    (r) => r.status === "published"
  );

  return NextResponse.json({
    schools,
    impactMetrics: metricsRes.data ?? [],
    summary: {
      schoolsReached: uniqueSchoolsReached,
      sessionsConducted: activeSchools.length,
      studentsReached: totalAttendance,
      registrations: regCounts,
      recognitionsReceived: publishedRecognitions.length,
    },
  });
}

export async function POST(request: Request) {
  const auth = await requireAdminApi("manage_schools_reports");
  if (!auth.ok) return auth.response;

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const kind = typeof body?.kind === "string" ? body.kind : undefined;

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database not configured." }, { status: 503 });
  }

  if (kind === "school_record") {
    const parsed = adminSchoolRecordSchema.safeParse(body?.data);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid school record." },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("schools_activity_records")
      .insert({
        school_name: parsed.data.schoolName,
        city_or_zone: parsed.data.cityOrZone,
        session_date: parsed.data.sessionDate,
        session_topic: parsed.data.sessionTopic,
        target_grade_range: parsed.data.targetGradeRange,
        attendance_total: parsed.data.attendanceTotal,
        activity_report: parsed.data.activityReport,
        pre_session_summary: { notes: parsed.data.preSessionSummary },
        post_session_summary: { notes: parsed.data.postSessionSummary },
        feedback_summary: parsed.data.feedbackSummary || null,
        is_archived: parsed.data.isArchived,
        recorded_by: auth.admin.id,
      })
      .select("*")
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });

    await recordAuditLog({
      actorId: auth.admin.id,
      actorEmail: auth.admin.email,
      actorRole: auth.admin.role,
      action: "create_school_record",
      entityType: "schools_activity_records",
      entityId: data.id,
      details: { schoolName: data.school_name, attendance: data.attendance_total },
    });

    return NextResponse.json({ item: data }, { status: 201 });
  }

  if (kind === "impact_metric") {
    const parsed = adminImpactMetricSchema.safeParse(body?.data);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid impact metric." },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("impact_metrics")
      .insert({
        metric_key: parsed.data.metricKey,
        label: parsed.data.label,
        recorded_value: parsed.data.recordedValue,
        target_value: parsed.data.targetValue ?? null,
        notes: parsed.data.notes ?? null,
        is_published: parsed.data.isPublished,
        verified_by: auth.admin.id,
        verified_at: new Date().toISOString(),
      })
      .select("*")
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });

    await recordAuditLog({
      actorId: auth.admin.id,
      actorEmail: auth.admin.email,
      actorRole: auth.admin.role,
      action: "create_verified_impact_metric",
      entityType: "impact_metrics",
      entityId: data.id,
      details: { label: data.label, recordedValue: data.recorded_value },
    });

    revalidatePublicContent(["impact-metrics"], ["/", "/about", "/partnerships"]);
    return NextResponse.json({ item: data }, { status: 201 });
  }

  return NextResponse.json({ error: "Unsupported kind." }, { status: 400 });
}

export async function PATCH(request: Request) {
  const auth = await requireAdminApi("manage_schools_reports");
  if (!auth.ok) return auth.response;

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const kind = typeof body?.kind === "string" ? body.kind : undefined;

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database not configured." }, { status: 503 });
  }

  if (kind === "contact_message") {
    const parsed = contactStatusSchema.safeParse(body?.data);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid message update." }, { status: 400 });
    }
    const { data, error } = await supabase
      .from("contact_messages")
      .update({
        status: parsed.data.status,
        admin_notes: parsed.data.adminNotes ?? null,
        handled_by: auth.admin.id,
      })
      .eq("id", parsed.data.id)
      .select("*")
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ item: data });
  }

  if (kind === "school_archive") {
    const id = typeof body?.id === "string" ? body.id : undefined;
    const isArchived = Boolean(body?.isArchived);
    if (!id) return NextResponse.json({ error: "Missing record id." }, { status: 400 });

    const { data, error } = await supabase
      .from("schools_activity_records")
      .update({ is_archived: isArchived })
      .eq("id", id)
      .select("*")
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });

    await recordAuditLog({
      actorId: auth.admin.id,
      actorEmail: auth.admin.email,
      actorRole: auth.admin.role,
      action: isArchived ? "archive_school_record" : "restore_school_record",
      entityType: "schools_activity_records",
      entityId: id,
    });

    return NextResponse.json({ item: data });
  }

  if (kind === "impact_metric_toggle") {
    const id = typeof body?.id === "string" ? body.id : undefined;
    const isPublished = Boolean(body?.isPublished);
    if (!id) return NextResponse.json({ error: "Missing metric id." }, { status: 400 });

    const { data, error } = await supabase
      .from("impact_metrics")
      .update({
        is_published: isPublished,
        verified_by: auth.admin.id,
        verified_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select("*")
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });

    revalidatePublicContent(["impact-metrics"], ["/", "/about", "/partnerships"]);
    return NextResponse.json({ item: data });
  }

  return NextResponse.json({ error: "Unsupported kind." }, { status: 400 });
}
