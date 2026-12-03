import { NextResponse } from "next/server";
import { checkRateLimit, extractClientIp } from "@/lib/security/rateLimit";
import { contactSubmissionSchema } from "@/lib/security/validation";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const ip = extractClientIp(request.headers);
  const rate = await checkRateLimit({
    scope: "contact",
    identifier: ip,
    limit: 5,
    windowMs: 10 * 60 * 1000,
  });

  if (!rate.available) {
    return NextResponse.json(
      { error: "Contact service is temporarily unavailable. Please try again shortly." },
      { status: 503 }
    );
  }

  if (!rate.allowed) {
    return NextResponse.json(
      {
        error: `Too many messages sent. Please wait ${rate.retryAfterSeconds} seconds and try again.`,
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

  const parsed = contactSubmissionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message ?? "Please check your form details.",
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const input = parsed.data;
  if (input.honeypot.trim().length > 0) {
    return NextResponse.json({ ok: true });
  }

  const adminClient = createSupabaseAdminClient();
  if (!adminClient) {
    return NextResponse.json(
      {
        error:
          "Contact storage is not configured yet. Please configure Supabase environment variables or email us directly.",
      },
      { status: 503 }
    );
  }

  const { error } = await adminClient.from("contact_messages").insert({
    sender_name: input.senderName,
    contact_info: input.contactInfo,
    organization: input.organization || null,
    inquiry_type: input.inquiryType,
    message: input.message,
  });

  if (error) {
    return NextResponse.json(
      { error: "Unable to save your message right now. Please try again later." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    ok: true,
    message: "Thank you. Your inquiry has been recorded for our team to review.",
  });
}
