import { beforeEach, describe, expect, it, vi } from "vitest";

const { requireAdminApi, createSupabaseServerClient, queryResults } = vi.hoisted(() => ({
  requireAdminApi: vi.fn(),
  createSupabaseServerClient: vi.fn(),
  queryResults: {} as Record<string, unknown>,
}));

vi.mock("@/lib/auth/requireAdmin", () => ({ requireAdminApi }));
vi.mock("@/lib/supabase/server", () => ({ createSupabaseServerClient }));
vi.mock("@/lib/audit", () => ({ recordAuditLog: vi.fn() }));
vi.mock("@/lib/cache/revalidatePublic", () => ({ revalidatePublicContent: vi.fn() }));

import { GET } from "./route";

function queryBuilder(table: string) {
  const result = queryResults[table];
  const builder = {
    select: vi.fn(() => builder),
    order: vi.fn(() => builder),
    then: (resolve: (value: unknown) => unknown, reject: (reason: unknown) => unknown) =>
      Promise.resolve(result).then(resolve, reject),
  };
  return builder;
}

describe("admin schools and reports API integration", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    requireAdminApi.mockResolvedValue({ ok: true, admin: { role: "administrator" } });
    queryResults.schools_activity_records = {
      data: [{ school_name: "Mekelle High", attendance_total: 40, is_archived: false }],
      error: null,
    };
    queryResults.impact_metrics = { data: [], error: null };
    queryResults.event_registrations = {
      data: [{ submission_status: "pending" }, { submission_status: "approved" }],
      error: null,
    };
    queryResults.school_recognitions = {
      data: [{ id: "recognition-1", status: "published" }],
      error: null,
    };
    createSupabaseServerClient.mockResolvedValue({
      from: vi.fn((table: string) => queryBuilder(table)),
    });
  });

  it("returns calculated totals from the source records", async () => {
    const response = await GET(new Request("http://localhost/api/admin/schools-reports"));

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({
      summary: {
        schoolsReached: 1,
        sessionsConducted: 1,
        studentsReached: 40,
        registrations: { total: 2, pending: 1, approved: 1 },
        recognitionsReceived: 1,
      },
    });
  });

  it("loads school activity without depending on reporting queries", async () => {
    const from = vi.fn((table: string) => queryBuilder(table));
    createSupabaseServerClient.mockResolvedValueOnce({ from });

    const response = await GET(
      new Request("http://localhost/api/admin/schools-reports?view=schools")
    );

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      schools: [
        { school_name: "Mekelle High", attendance_total: 40, is_archived: false },
      ],
    });
    expect(from).toHaveBeenCalledTimes(1);
    expect(from).toHaveBeenCalledWith("schools_activity_records");
  });

  it("returns a database error instead of reporting failed totals as zero", async () => {
    queryResults.event_registrations = {
      data: null,
      error: { message: "Registration query failed." },
    };

    const response = await GET(new Request("http://localhost/api/admin/schools-reports"));

    expect(response.status).toBe(500);
    await expect(response.json()).resolves.toEqual({ error: "Registration query failed." });
  });
});
