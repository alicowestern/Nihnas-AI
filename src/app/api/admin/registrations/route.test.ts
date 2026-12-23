import { beforeEach, describe, expect, it, vi } from "vitest";

const { requireAdminApi, createSupabaseServerClient, update, range } = vi.hoisted(() => ({
  requireAdminApi: vi.fn(),
  createSupabaseServerClient: vi.fn(),
  update: vi.fn(),
  range: vi.fn(),
}));

vi.mock("@/lib/auth/requireAdmin", () => ({ requireAdminApi }));
vi.mock("@/lib/supabase/server", () => ({ createSupabaseServerClient }));
vi.mock("@/lib/audit", () => ({ recordAuditLog: vi.fn() }));

import { GET, PATCH } from "./route";

const id = "11111111-1111-4111-8111-111111111111";
const row = {
  id,
  student_full_name: "Student Example",
  grade_level: "Grade 10",
  school_name: "Mekelle High",
  submission_status: "pending",
  created_at: "2026-01-01",
  custom_answers: { q1: "=SUM(1)", old: "kept" },
  events: { title: "Workshop", custom_fields: [{ id: "q1", label: "Laptop, tablet?" }] },
};

describe("admin registrations API", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    requireAdminApi.mockResolvedValue({ ok: true, admin: { id: "a", role: "administrator" } });
    update.mockReturnValue({
      eq: () => ({ select: () => ({ single: async () => ({ data: { id }, error: null }) }) }),
    });
    const query: Record<string, unknown> = { range };
    for (const method of ["select", "order", "eq"]) query[method] = () => query;
    createSupabaseServerClient.mockResolvedValue({ from: () => ({ ...query, update }) });
  });

  it("exports custom answers as escaped CSV columns", async () => {
    range.mockResolvedValue({ data: [row], error: null });

    const response = await GET(new Request("http://localhost/api?format=csv"));
    const [header, line] = (await response.text()).split("\n");

    expect(header).toMatch(/Submitted At,"Laptop, tablet\?",old$/);
    expect(line).toMatch(/2026-01-01,'=SUM\(1\),kept$/);
  });

  it("returns every page of registrations", async () => {
    range
      .mockResolvedValueOnce({ data: Array.from({ length: 1000 }, () => row), error: null })
      .mockResolvedValueOnce({ data: [row], error: null });

    const response = await GET(new Request("http://localhost/api"));

    expect(((await response.json()) as { items: unknown[] }).items).toHaveLength(1001);
    expect(range.mock.calls).toEqual([[0, 999], [1000, 1999]]);
  });

  it("keeps reviewer notes when only the status changes", async () => {
    const patch = (body: object) =>
      PATCH(
        new Request("http://localhost/api", {
          method: "PATCH",
          body: JSON.stringify({ id, submissionStatus: "approved", ...body }),
        })
      );

    await patch({});
    await patch({ reviewerNotes: "Called parent" });

    expect(update.mock.calls[0][0]).not.toHaveProperty("reviewer_notes");
    expect(update.mock.calls[1][0]).toMatchObject({ reviewer_notes: "Called parent" });
  });
});
