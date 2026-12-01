import { NextResponse } from "next/server";
import { checkRateLimit, extractClientIp } from "@/lib/security/rateLimit";
import {
  buildRegistrationDedupeKey,
  eventRegistrationSchema,
} from "@/lib/security/validation";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const ip = extractClientIp(request.headers);
  const rate = checkRateLimit({
    key: `registration:${ip}`,
    limit: 5,
    windowMs: 10 * 60 * 1000,
  });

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

  const { data: event, error: eventError } = await adminClient
    .from("events")
    .select(
      "id, title, status, registration_enabled, registration_opens_at, registration_closes_at, capacity"
    )
    .eq("id", input.eventId)
    .maybeSingle();

  if (eventError || !event) {
    return NextResponse.json({ error: "Event not found." }, { status: 404 });
  }

  if (event.status !== "published" || !event.registration_enabled) {
    return NextResponse.json(
      { error: "Registration is not currently open for this event." },
      { status: 400 }
    );
  }

  const now = new Date();
  if (event.registration_opens_at && new Date(event.registration_opens_at) > now) {
    return NextResponse.json(
      { error: "Registration for this event has not opened yet." },
      { status: 400 }
    );
  }
  if (event.registration_closes_at && new Date(event.registration_closes_at) < now) {
    return NextResponse.json(
      { error: "Registration for this event has closed." },
      { status: 400 }
    );
  }

  let initialStatus: "pending" | "waitlisted" = "pending";
  if (event.capacity) {
    const { count } = await adminClient
      .from("event_registrations")
      .select("id", { count: "exact", head: true })
      .eq("event_id", event.id)
      .in("submission_status", ["pending", "approved"]);

    if ((count ?? 0) >= event.capacity) {
      initialStatus = "waitlisted";
    }
  }

  const dedupeKey = buildRegistrationDedupeKey({
    studentFullName: input.studentFullName,
    schoolName: input.schoolName,
    contactEmail: input.contactEmail,
    contactPhone: input.contactPhone || input.parentGuardianContact,
  });

  const { data: inserted, error: insertError } = await adminClient
    .from("event_registrations")
    .insert({
      event_id: event.id,
      student_full_name: input.studentFullName,
      grade_level: input.gradeLevel,
      school_name: input.schoolName,
      contact_email: input.contactEmail || null,
      contact_phone: input.contactPhone || null,
      parent_guardian_contact: input.parentGuardianContact || null,
      consent_confirmed: true,
      custom_answers: input.customAnswers,
      dedupe_key: dedupeKey,
      submission_status: initialStatus,
    })
    .select("id, submission_status")
    .single();

  if (insertError) {
    if (insertError.code === "23505") {
      return NextResponse.json(
        {
          error:
            "A registration with these details already exists for this event.",
        },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: "Unable to complete registration. Please try again later." },
      { status: 500 }
    );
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
