import { beforeEach, describe, expect, it, vi } from "vitest";

const { checkRateLimit, createSupabaseAdminClient, rpc, eventLookup } = vi.hoisted(() => ({
  eventLookup: vi.fn(),
  checkRateLimit: vi.fn(),
  createSupabaseAdminClient: vi.fn(),
  rpc: vi.fn(),
}));

vi.mock("@/lib/security/rateLimit", () => ({
  checkRateLimit,
  extractClientIp: () => "203.0.113.12",
}));
vi.mock("@/lib/supabase/server", () => ({ createSupabaseAdminClient }));

import { POST } from "./route";

const validRegistration = {
  eventId: "11111111-1111-4111-8111-111111111111",
  studentFullName: "Student Example",
  gradeLevel: "Grade 10",
  schoolName: "Mekelle High School",
  contactPhone: "+251900000000",
  consentConfirmed: true,
};

function request(body: unknown) {
  return new Request("http://localhost/api/registrations", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("POST /api/registrations", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    checkRateLimit.mockResolvedValue({
      available: true,
      allowed: true,
      remaining: 4,
      retryAfterSeconds: 0,
    });
    rpc.mockResolvedValue({
      data: { id: "abcdef12-3456-4789-abcd-0123456789ab", submission_status: "pending" },
      error: null,
    });
    eventLookup.mockResolvedValue({ data: { custom_fields: [] }, error: null });
    createSupabaseAdminClient.mockReturnValue({
      rpc,
      from: () => ({ select: () => ({ eq: () => ({ maybeSingle: eventLookup }) }) }),
    });
  });

  it("stores valid registrations through the atomic capacity RPC", async () => {
    const response = await POST(request(validRegistration));

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({
      ok: true,
      referenceId: "ABCDEF12",
      submissionStatus: "pending",
    });
    expect(rpc).toHaveBeenCalledWith(
      "create_event_registration",
      expect.objectContaining({
        p_event_id: validRegistration.eventId,
        p_student_full_name: validRegistration.studentFullName,
        p_dedupe_key: expect.stringContaining("student example"),
      })
    );
  });

  it("returns validation errors without touching storage", async () => {
    const response = await POST(request({ ...validRegistration, consentConfirmed: false }));

    expect(response.status).toBe(400);
    expect(rpc).not.toHaveBeenCalled();
    expect(checkRateLimit).not.toHaveBeenCalled();
  });

  it("allows a whole class to register from one shared IP address", async () => {
    await POST(request(validRegistration));

    expect(checkRateLimit).toHaveBeenCalledWith(expect.objectContaining({ limit: 60 }));
  });

  it("enforces required event questions on the server", async () => {
    eventLookup.mockResolvedValue({
      data: { custom_fields: [{ id: "q1", label: "Laptop?", type: "text", required: true }] },
      error: null,
    });

    const missing = await POST(request(validRegistration));
    expect(missing.status).toBe(400);
    await expect(missing.json()).resolves.toEqual({ error: "Please answer: Laptop?" });
    expect(rpc).not.toHaveBeenCalled();

    const answered = await POST(
      request({ ...validRegistration, customAnswers: { q1: "Yes", unknown: "dropped" } })
    );
    expect(answered.status).toBe(200);
    expect(rpc).toHaveBeenCalledWith(
      "create_event_registration",
      expect.objectContaining({ p_custom_answers: { q1: "Yes" } })
    );
  });

  it("maps duplicate registrations to a conflict response", async () => {
    rpc.mockResolvedValue({ data: { error: "duplicate_registration" }, error: null });

    const response = await POST(request(validRegistration));

    expect(response.status).toBe(409);
    await expect(response.json()).resolves.toMatchObject({ error: expect.any(String) });
  });

  it("returns the waitlist status from the atomic capacity check", async () => {
    rpc.mockResolvedValue({
      data: { id: "abcdef12-3456-4789-abcd-0123456789ab", submission_status: "waitlisted" },
      error: null,
    });

    const response = await POST(request(validRegistration));

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({ submissionStatus: "waitlisted" });
  });

  it("fails closed when the shared rate limit service is unavailable", async () => {
    checkRateLimit.mockResolvedValue({
      available: false,
      allowed: false,
      remaining: 0,
      retryAfterSeconds: 0,
    });

    const response = await POST(request(validRegistration));

    expect(response.status).toBe(503);
    expect(createSupabaseAdminClient).not.toHaveBeenCalled();
  });
});
