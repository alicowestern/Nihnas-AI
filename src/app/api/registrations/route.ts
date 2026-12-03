import { NextResponse } from "next/server";
import { checkRateLimit, extractClientIp } from "@/lib/security/rateLimit";
import {
  buildRegistrationDedupeKey,
  eventRegistrationSchema,
} from "@/lib/security/validation";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const ip = extractClientIp(request.headers);
  const rate = await checkRateLimit({
    scope: "registration",
    identifier: ip,
    limit: 5,
    windowMs: 10 * 60 * 1000,
  });

  if (!rate.available) {
    return NextResponse.json(
      { error: "Registration service is temporarily unavailable. Please try again shortly." },
      { status: 503 }
    );
  }

  if (!rate.allowed) {
    return NextResponse.json(
      {
        error: `Too many registration attempts. Please try again in ${rate.retryAfterSeconds} seconds.`,
      },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
  }

  const parsed = eventRegistrationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message ?? "Invalid registration details.",
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const input = parsed.data;
  if (input.honeypot.trim().length > 0) {
    // Silent spam drop without storing
    return NextResponse.json({ ok: true, status: "pending" });
  }

  const adminClient = createSupabaseAdminClient();
  if (!adminClient) {
    return NextResponse.json(
      {
        error:
          "Event registration storage is not configured yet. Please configure Supabase environment variables.",
      },
      { status: 503 }
    );
  }

  const dedupeKey = buildRegistrationDedupeKey({
    studentFullName: input.studentFullName,
    schoolName: input.schoolName,
    contactEmail: input.contactEmail,
    contactPhone: input.contactPhone || input.parentGuardianContact,
  });

  const { data: registration, error: registrationError } = await adminClient.rpc(
    "create_event_registration",
    {
      p_event_id: input.eventId,
      p_student_full_name: input.studentFullName,
      p_grade_level: input.gradeLevel,
      p_school_name: input.schoolName,
      p_contact_email: input.contactEmail || null,
      p_contact_phone: input.contactPhone || null,
      p_parent_guardian_contact: input.parentGuardianContact || null,
      p_custom_answers: input.customAnswers,
      p_dedupe_key: dedupeKey,
    }
  );

  if (registrationError) {
    return NextResponse.json(
      { error: "Unable to complete registration. Please try again later." },
      { status: 500 }
    );
  }

  if (!registration || typeof registration !== "object") {
    return NextResponse.json({ error: "Unable to complete registration." }, { status: 500 });
  }

  const registrationErrorCode = (registration as { error?: string }).error;
  if (registrationErrorCode === "event_not_found") {
    return NextResponse.json({ error: "Event not found." }, { status: 404 });
  }
  if (registrationErrorCode === "registration_not_open") {
    return NextResponse.json(
      { error: "Registration for this event has not opened yet." },
      { status: 400 }
    );
  }
  if (registrationErrorCode === "registration_closed") {
    return NextResponse.json(
      { error: "Registration is not currently open for this event." },
      { status: 400 }
    );
  }
  if (registrationErrorCode === "duplicate_registration") {
    return NextResponse.json(
      { error: "A registration with these details already exists for this event." },
      { status: 409 }
    );
  }

  const inserted = registration as { id?: string; submission_status?: "pending" | "waitlisted" };
  if (!inserted.id || !inserted.submission_status) {
    return NextResponse.json({ error: "Unable to complete registration." }, { status: 500 });
  }

  return NextResponse.json({
    ok: true,
    referenceId: inserted.id.slice(0, 8).toUpperCase(),
    submissionStatus: inserted.submission_status,
    message:
      inserted.submission_status === "waitlisted"
        ? "Event capacity has been reached; your submission has been placed on the waitlist for administrator review."
        : "Your registration has been received and will be reviewed by our team.",
  });
}
