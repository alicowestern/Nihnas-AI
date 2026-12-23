import { NextResponse } from "next/server";
import { z } from "zod";
import { recordAuditLog } from "@/lib/audit";
import { requireAdminApi } from "@/lib/auth/requireAdmin";
import { describeCustomAnswers } from "@/lib/content/customAnswers";
import { escapeCsvCell } from "@/lib/security/csv";
import { fetchAllRows } from "@/lib/supabase/fetchAllRows";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const updateStatusSchema = z.object({
  id: z.string().uuid(),
  submissionStatus: z.enum(["pending", "approved", "rejected", "waitlisted"]),
  reviewerNotes: z.string().trim().max(500).optional(),
});

export async function GET(request: Request) {
  const auth = await requireAdminApi("manage_registrations");
  if (!auth.ok) return auth.response;

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database not configured." }, { status: 503 });
  }

  const { searchParams } = new URL(request.url);
  const eventId = searchParams.get("eventId");
  const status = searchParams.get("status");
  const query = searchParams.get("q")?.trim().toLowerCase() ?? "";
  const format = searchParams.get("format");

  const { data, error } = await fetchAllRows((from, to) => {
    let dbQuery = supabase
      .from("event_registrations")
      .select("*, events(title, slug, custom_fields)")
      .order("created_at", { ascending: false })
      .order("id");

    if (eventId && eventId !== "all") {
      dbQuery = dbQuery.eq("event_id", eventId);
    }
    if (status && status !== "all") {
      dbQuery = dbQuery.eq("submission_status", status);
    }
    return dbQuery.range(from, to);
  });
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const rows = (data ?? []).filter((row) => {
    if (!query) return true;
    return (
      row.student_full_name.toLowerCase().includes(query) ||
      row.school_name.toLowerCase().includes(query) ||
      (row.contact_email ?? "").toLowerCase().includes(query) ||
      (row.contact_phone ?? "").toLowerCase().includes(query)
    );
  });

  if (format === "csv") {
    await recordAuditLog({
      actorId: auth.admin.id,
      actorEmail: auth.admin.email,
      actorRole: auth.admin.role,
      action: "export_registrations_csv",
      entityType: "event_registrations",
      details: { count: rows.length, eventId: eventId ?? "all", status: status ?? "all" },
    });

    const answersByRow = rows.map((row) =>
      describeCustomAnswers(
        (row.events as { custom_fields?: unknown } | null)?.custom_fields,
        row.custom_answers
      )
    );
    const questionLabels = [
      ...new Set(answersByRow.flatMap((answers) => answers.map((item) => item.label))),
    ];

    const header = [
      "Event",
      "Student Name",
      "Grade Level",
      "School",
      "Email",
      "Phone",
      "Parent/Guardian Contact",
      "Status",
      "Submitted At",
      ...questionLabels.map(escapeCsvCell),
    ].join(",");

    const csvLines = rows.map((row, index) => {
      const ev = row.events as { title?: string } | null;
      return [
        escapeCsvCell(ev?.title ?? ""),
        escapeCsvCell(row.student_full_name),
        escapeCsvCell(row.grade_level),
        escapeCsvCell(row.school_name),
        escapeCsvCell(row.contact_email ?? ""),
        escapeCsvCell(row.contact_phone ?? ""),
        escapeCsvCell(row.parent_guardian_contact ?? ""),
        escapeCsvCell(row.submission_status),
        escapeCsvCell(row.created_at),
        ...questionLabels.map((label) =>
          escapeCsvCell(
            answersByRow[index]
              .filter((item) => item.label === label)
              .map((item) => item.answer)
              .join("; ")
          )
        ),
      ].join(",");
    });

    const csvContent = [header, ...csvLines].join("\n");
    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="nihnas-registrations.csv"',
      },
    });
  }

  return NextResponse.json({ items: rows });
}

export async function PATCH(request: Request) {
  const auth = await requireAdminApi("manage_registrations");
  if (!auth.ok) return auth.response;

  const body = await request.json().catch(() => null);
  const parsed = updateStatusSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid payload." },
      { status: 400 }
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database not configured." }, { status: 503 });
  }

  const { data, error } = await supabase
    .from("event_registrations")
    .update({
      submission_status: parsed.data.submissionStatus,
      ...(parsed.data.reviewerNotes !== undefined
        ? { reviewer_notes: parsed.data.reviewerNotes || null }
        : {}),
      reviewed_by: auth.admin.id,
      reviewed_at: new Date().toISOString(),
    })
    .eq("id", parsed.data.id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  await recordAuditLog({
    actorId: auth.admin.id,
    actorEmail: auth.admin.email,
    actorRole: auth.admin.role,
    action: "review_registration",
    entityType: "event_registrations",
    entityId: data.id,
    details: { submissionStatus: parsed.data.submissionStatus },
  });

  return NextResponse.json({ item: data });
}
