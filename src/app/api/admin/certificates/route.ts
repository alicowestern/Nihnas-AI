import { NextResponse } from "next/server";
import { recordAuditLog } from "@/lib/audit";
import { requireAdminApi } from "@/lib/auth/requireAdmin";
import { adminCertificateSchema } from "@/lib/security/validation";
import {
  createSupabaseAdminClient,
  createSupabaseServerClient,
} from "@/lib/supabase/server";

export async function GET(request: Request) {
  const auth = await requireAdminApi("manage_certificates");
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const signedPath = searchParams.get("signed");

  if (signedPath) {
    const adminClient = createSupabaseAdminClient();
    if (!adminClient) {
      return NextResponse.json({ error: "Storage not configured." }, { status: 503 });
    }
    const { data, error } = await adminClient.storage
      .from("private-records")
      .createSignedUrl(signedPath, 120);

    if (error || !data) {
      return NextResponse.json({ error: "Unable to create signed link." }, { status: 400 });
    }
    return NextResponse.json({ signedUrl: data.signedUrl });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database not configured." }, { status: 503 });
  }

  const { data, error } = await supabase
    .from("certificates")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ items: data ?? [] });
}

export async function POST(request: Request) {
  const auth = await requireAdminApi("manage_certificates");
  if (!auth.ok) return auth.response;

  const body = await request.json().catch(() => null);
  const parsed = adminCertificateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid certificate details." },
      { status: 400 }
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database not configured." }, { status: 503 });
  }

  const { data, error } = await supabase
    .from("certificates")
    .insert({
      certificate_number: parsed.data.certificateNumber.toUpperCase(),
      recipient_name: parsed.data.recipientName,
      certificate_title: parsed.data.certificateTitle,
      program_or_event: parsed.data.programOrEvent,
      issue_date: parsed.data.issueDate,
      file_path: parsed.data.filePath ?? null,
      is_file_public: parsed.data.isFilePublic,
      is_revoked: parsed.data.isRevoked,
      status: parsed.data.status,
      issued_by: auth.admin.id,
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  await recordAuditLog({
    actorId: auth.admin.id,
    actorEmail: auth.admin.email,
    actorRole: auth.admin.role,
    action: "issue_certificate",
    entityType: "certificates",
    entityId: data.id,
    details: { certificateNumber: data.certificate_number },
  });

  return NextResponse.json({ item: data }, { status: 201 });
}

export async function PATCH(request: Request) {
  const auth = await requireAdminApi("manage_certificates");
  if (!auth.ok) return auth.response;

  const body = await request.json().catch(() => null);
  const parsed = adminCertificateSchema.safeParse(body);
  if (!parsed.success || !parsed.data.id) {
    return NextResponse.json(
      { error: "Valid certificate ID and details are required." },
      { status: 400 }
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database not configured." }, { status: 503 });
  }

  const { data, error } = await supabase
    .from("certificates")
    .update({
      certificate_number: parsed.data.certificateNumber.toUpperCase(),
      recipient_name: parsed.data.recipientName,
      certificate_title: parsed.data.certificateTitle,
      program_or_event: parsed.data.programOrEvent,
      issue_date: parsed.data.issueDate,
      file_path: parsed.data.filePath ?? null,
      is_file_public: parsed.data.isFilePublic,
      is_revoked: parsed.data.isRevoked,
      status: parsed.data.status,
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
    action: "update_certificate",
    entityType: "certificates",
    entityId: data.id,
    details: { certificateNumber: data.certificate_number, isRevoked: data.is_revoked },
  });

  return NextResponse.json({ item: data });
}
