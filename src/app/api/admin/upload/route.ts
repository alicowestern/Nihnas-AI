import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { recordAuditLog } from "@/lib/audit";
import { hasCapability } from "@/lib/auth/permissions";
import { requireAdminApi } from "@/lib/auth/requireAdmin";
import { validateUploadContent, validateUploadFile } from "@/lib/security/validation";
import { getPublicStorageUrl } from "@/lib/supabase/env";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const auth = await requireAdminApi("edit_content");
  if (!auth.ok) return auth.response;

  const formData = await request.formData().catch(() => null);
  if (!formData) {
    return NextResponse.json({ error: "Invalid multipart form data." }, { status: 400 });
  }

  const file = formData.get("file");
  const bucketRaw = formData.get("bucket");
  const folderRaw = formData.get("folder");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "File is required." }, { status: 400 });
  }

  const bucket = bucketRaw === "private-records" ? "private-records" : "public-media";
  if (bucket === "private-records" && !hasCapability(auth.admin.role, "manage_private_records")) {
    return NextResponse.json(
      { error: "Only Administrators or the Founder can upload private records." },
      { status: 403 }
    );
  }

  const validation = validateUploadFile({
    fileName: file.name,
    mimeType: file.type,
    sizeBytes: file.size,
    bucket,
  });

  if (!validation.ok) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }

  const fileBytes = new Uint8Array(await file.arrayBuffer());
  const contentValidation = validateUploadContent({ mimeType: file.type, bytes: fileBytes });
  if (!contentValidation.ok) {
    return NextResponse.json({ error: contentValidation.error }, { status: 400 });
  }

  const adminClient = createSupabaseAdminClient();
  if (!adminClient) {
    return NextResponse.json(
      { error: "Supabase Storage is not configured." },
      { status: 503 }
    );
  }

  const safeFolder =
    typeof folderRaw === "string" && /^[a-z0-9-]+$/i.test(folderRaw)
      ? folderRaw.toLowerCase()
      : "general";
  const objectPath = `${safeFolder}/${crypto.randomUUID()}.${validation.safeExtension}`;

  const buffer = Buffer.from(fileBytes);
  const { error: uploadError } = await adminClient.storage
    .from(bucket)
    .upload(objectPath, buffer, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    return NextResponse.json(
      { error: `Upload failed: ${uploadError.message}` },
      { status: 500 }
    );
  }

  await recordAuditLog({
    actorId: auth.admin.id,
    actorEmail: auth.admin.email,
    actorRole: auth.admin.role,
    action: "upload_file",
    entityType: `storage:${bucket}`,
    entityId: objectPath,
    details: { fileName: file.name, mimeType: file.type, sizeBytes: file.size },
  });

  return NextResponse.json({
    ok: true,
    bucket,
    path: objectPath,
    publicUrl: bucket === "public-media" ? getPublicStorageUrl("public-media", objectPath) : null,
  });
}
