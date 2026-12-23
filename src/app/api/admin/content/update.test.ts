import { beforeEach, describe, expect, it, vi } from "vitest";

const { requireAdminApi, createSupabaseServerClient, lookup, select, update } = vi.hoisted(() => ({
  requireAdminApi: vi.fn(),
  createSupabaseServerClient: vi.fn(),
  lookup: vi.fn(),
  select: vi.fn(),
  update: vi.fn(),
}));

vi.mock("@/lib/auth/requireAdmin", () => ({ requireAdminApi }));
vi.mock("@/lib/supabase/server", () => ({ createSupabaseServerClient }));
vi.mock("@/lib/audit", () => ({ recordAuditLog: vi.fn() }));
vi.mock("@/lib/cache/revalidatePublic", () => ({ revalidatePublicContent: vi.fn() }));

import { PATCH as patchContent } from "./route";
import { PATCH as patchRecognition } from "../recognition/route";

const id = "11111111-1111-4111-8111-111111111111";
const announcement = {
  id,
  slug: "pilot-update",
  title: "Pilot update",
  summary: "A short pilot summary.",
  body: "The full announcement body.",
  category: "Update",
  status: "published",
};

function request(body: unknown) {
  return new Request("http://localhost/api", { method: "PATCH", body: JSON.stringify(body) });
}

function signInAs(role: "administrator" | "content_editor") {
  requireAdminApi.mockResolvedValue({ ok: true, admin: { id: "a", email: "a@example.org", role } });
}

describe("admin updates of existing content", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    signInAs("administrator");
    lookup.mockResolvedValue({ data: { status: "draft", published_at: null }, error: null });
    select.mockReturnValue({ eq: () => ({ maybeSingle: lookup }) });
    update.mockImplementation((payload) => ({
      eq: () => ({
        select: () => ({ single: async () => ({ data: { id, ...payload }, error: null }) }),
      }),
    }));
    createSupabaseServerClient.mockResolvedValue({ from: () => ({ select, update }) });
  });

  it("publishes team members without writing a column their table lacks", async () => {
    const response = await patchContent(
      request({ entity: "team", quickStatus: { id, status: "published" } })
    );

    expect(response.status).toBe(200);
    expect(select).toHaveBeenCalledWith("status");
    expect(update.mock.calls[0][0]).not.toHaveProperty("published_at");
  });

  it("sets the publish date on first publish and keeps it on later edits", async () => {
    await patchContent(request({ entity: "announcements", data: announcement }));
    expect(update.mock.calls[0][0]).toHaveProperty("published_at");

    lookup.mockResolvedValue({
      data: { status: "published", published_at: "2026-01-01T00:00:00Z" },
      error: null,
    });
    await patchContent(request({ entity: "announcements", data: announcement }));
    await patchRecognition(request({ quickStatus: { id, status: "published" } }));
    expect(update.mock.calls[1][0]).not.toHaveProperty("published_at");
    expect(update.mock.calls[2][0]).not.toHaveProperty("published_at");
  });

  it("keeps the related event unless the client changes it", async () => {
    await patchContent(request({ entity: "announcements", data: announcement }));
    expect(update.mock.calls[0][0]).not.toHaveProperty("related_event_id");

    await patchContent(
      request({ entity: "announcements", data: { ...announcement, relatedEventId: null } })
    );
    expect(update.mock.calls[1][0]).toMatchObject({ related_event_id: null });
  });

  it.each(["published", "archived"])("stops editors from changing %s items", async (status) => {
    signInAs("content_editor");
    lookup.mockResolvedValue({ data: { status, published_at: null }, error: null });

    const responses = await Promise.all([
      patchContent(
        request({ entity: "announcements", data: { ...announcement, status: "draft" } })
      ),
      patchContent(request({ entity: "announcements", quickStatus: { id, status: "draft" } })),
      patchRecognition(request({ quickStatus: { id, status: "draft" } })),
    ]);

    expect(responses.map((response) => response.status)).toEqual([403, 403, 403]);
    expect(update).not.toHaveBeenCalled();
  });

  it("still lets editors update drafts", async () => {
    signInAs("content_editor");
    const response = await patchContent(
      request({ entity: "announcements", data: { ...announcement, status: "pending_review" } })
    );
    expect(response.status).toBe(200);
  });
});
