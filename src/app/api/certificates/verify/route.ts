import { NextResponse } from "next/server";
import { checkRateLimit, extractClientIp } from "@/lib/security/rateLimit";
import { certificateLookupSchema } from "@/lib/security/validation";
import { getPublicStorageUrl } from "@/lib/supabase/env";
import { createSupabasePublicClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const ip = extractClientIp(request.headers);
  const rate = checkRateLimit({
    key: `cert-verify:${ip}`,
    limit: 20,
    windowMs: 5 * 60 * 1000,
  });

  if (!rate.allowed) {
    return NextResponse.json(
      {
        error: `Too many verification requests. Please retry in ${rate.retryAfterSeconds} seconds.`,
      },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = certificateLookupSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid Certificate ID." },
      { status: 400 }
    );
  }

  const supabase = createSupabasePublicClient();
  if (!supabase) {
    return NextResponse.json(
      {
        error:
          "Certificate verification database is not configured yet. Set Supabase environment variables to enable live lookups.",
      },
      { status: 503 }
    );
  }

  const { data, error } = await supabase.rpc("verify_certificate_by_number", {
    p_certificate_number: parsed.data.certificateNumber,
  });

  if (error) {
    return NextResponse.json(
      { error: "Verification lookup failed. Please try again shortly." },
      { status: 500 }
    );
  }

  const match = Array.isArray(data) ? data[0] : data;

  if (!match) {
    return NextResponse.json({
      found: false,
      valid: false,
      certificateNumber: parsed.data.certificateNumber.toUpperCase(),
      statusLabel: "Not Found",
    });
  }

  // Return strictly minimum verification info; never expose private file paths unless explicitly marked public.
  return NextResponse.json({
    found: true,
    valid: Boolean(match.valid),
    certificateNumber: match.certificate_number,
    certificateTitle: match.certificate_title,
    recipientName: match.recipient_name,
    programOrEvent: match.program_or_event,
    issueDate: match.issue_date,
    statusLabel: match.status_label,
    publicFileUrl: match.public_file_path
      ? getPublicStorageUrl("public-media", match.public_file_path)
      : null,
  });
}
