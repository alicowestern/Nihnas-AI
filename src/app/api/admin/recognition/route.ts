import { NextResponse } from "next/server";
import { z } from "zod";
import { recordAuditLog } from "@/lib/audit";
import { canSetContentStatus } from "@/lib/auth/permissions";
import { requireAdminApi } from "@/lib/auth/requireAdmin";
import { revalidatePublicContent } from "@/lib/cache/revalidatePublic";
import { adminRecognitionSchema, contentStatusSchema } from "@/lib/security/validation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

function revalidateRecognition() {
  revalidatePublicContent(["recognitions"], ["/", "/recognition"]);
}

export async function GET() {
  const auth = await requireAdminApi("edit_content");
  if (!auth.ok) return auth.response;

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database not configured." }, { status: 503 });
  }

  const { data, error } = await supabase
    .from("school_recognitions")
    .select("*")
    .order("received_date", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ items: data ?? [] });
}

export async function POST(request: Request) {
  return upsertRecognition(request, "create");
}

export async function PATCH(request: Request) {
  return upsertRecognition(request, "update");
}

async function upsertRecognition(request: Request, mode: "create" | "update") {
  const auth = await requireAdminApi("edit_content");
  if (!auth.ok) return auth.response;

  const body = await request.json().catch(() => null);

  if (mode === "update" && body && typeof body === "object" && "quickStatus" in body) {
    const quickParsed = z
      .object({ id: z.string().uuid(), status: contentStatusSchema })
      .safeParse((body as { quickStatus?: unknown }).quickStatus);
    if (!quickParsed.success) {
      return NextResponse.json({ error: "Invalid recognition status update." }, { status: 400 });
    }
    if (!canSetContentStatus(auth.admin.role, quickParsed.data.status)) {
      return NextResponse.json(
        { error: "An Administrator or Founder must publish or archive recognitions." },
        { status: 403 }
      );
    }

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json({ error: "Database not configured." }, { status: 503 });
    }

    const { data, error } = await supabase
      .from("school_recognitions")
      .update({
        status: quickParsed.data.status,
        updated_by: auth.admin.id,
        ...(quickParsed.data.status === "published"
          ? { published_at: new Date().toISOString() }
          : {}),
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
      action: "status_school_recognition",
      entityType: "school_recognitions",
      entityId: data.id,
      details: { status: data.status },
    });

    revalidateRecognition();
    return NextResponse.json({ item: data });
  }

  const parsed = adminRecognitionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid recognition details." },
      { status: 400 }
    );
  }

  if (!canSetContentStatus(auth.admin.role, parsed.data.status)) {
    return NextResponse.json(
      {
        error:
          "Content Editors can only save Draft or Pending Review status. An Administrator or Founder must publish or archive.",
      },
      { status: 403 }
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database not configured." }, { status: 503 });
  }

  const dbPayload = {
    title: parsed.data.title,
    issuing_school_or_org: parsed.data.issuingSchoolOrOrg,
    recognition_type: parsed.data.recognitionType,
    received_date: parsed.data.receivedDate,
    related_session_or_program: parsed.data.relatedSessionOrProgram ?? null,
    description: parsed.data.description,
    document_path: parsed.data.documentPath ?? null,
    document_mime_type: parsed.data.documentMimeType ?? null,
    display_order: parsed.data.displayOrder,
    status: parsed.data.status,
    updated_by: auth.admin.id,
    ...(mode === "create" ? { uploaded_by: auth.admin.id } : {}),
    ...(parsed.data.status === "published"
      ? { published_at: new Date().toISOString() }
      : {}),
  };

  if (mode === "update") {
    if (!parsed.data.id) {
      return NextResponse.json({ error: "Record ID is required." }, { status: 400 });
    }
    const { data, error } = await supabase
      .from("school_recognitions")
      .update(dbPayload)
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
      action: "update_school_recognition",
      entityType: "school_recognitions",
      entityId: data.id,
      details: { status: data.status, issuingSchool: data.issuing_school_or_org },
    });

    revalidateRecognition();
    return NextResponse.json({ item: data });
  }

  const { data, error } = await supabase
    .from("school_recognitions")
    .insert(dbPayload)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  await recordAuditLog({
    actorId: auth.admin.id,
    actorEmail: auth.admin.email,
    actorRole: auth.admin.role,
    action: "create_school_recognition",
    entityType: "school_recognitions",
    entityId: data.id,
    details: { status: data.status, issuingSchool: data.issuing_school_or_org },
  });

  revalidateRecognition();
  return NextResponse.json({ item: data }, { status: 201 });
}

export async function DELETE(request: Request) {
  const auth = await requireAdminApi("archive_or_delete_content");
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing recognition id." }, { status: 400 });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database not configured." }, { status: 503 });
  }

  const hard = searchParams.get("hard") === "true";
  const { error } = hard
    ? await supabase.from("school_recognitions").delete().eq("id", id)
    : await supabase
        .from("school_recognitions")
        .update({ status: "archived", updated_by: auth.admin.id })
        .eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  await recordAuditLog({
    actorId: auth.admin.id,
    actorEmail: auth.admin.email,
    actorRole: auth.admin.role,
    action: hard ? "delete_school_recognition" : "archive_school_recognition",
    entityType: "school_recognitions",
    entityId: id,
  });

  revalidateRecognition();
  return NextResponse.json({ ok: true });
}
