import { beforeEach, describe, expect, it, vi } from "vitest";

const {
  requireAdminApi,
  createSupabaseServerClient,
  recordAuditLog,
  revalidatePublicContent,
  insertContent,
} = vi.hoisted(() => ({
    requireAdminApi: vi.fn(),
    createSupabaseServerClient: vi.fn(),
    recordAuditLog: vi.fn(),
    revalidatePublicContent: vi.fn(),
    insertContent: vi.fn(),
  }));

vi.mock("@/lib/auth/requireAdmin", () => ({ requireAdminApi }));
vi.mock("@/lib/supabase/server", () => ({ createSupabaseServerClient }));
vi.mock("@/lib/audit", () => ({ recordAuditLog }));
vi.mock("@/lib/cache/revalidatePublic", () => ({ revalidatePublicContent }));

import { GET, POST } from "./route";

const editor = {
  id: "admin-1",
  email: "editor@example.org",
  fullName: "Content Editor",
  role: "content_editor" as const,
  isActive: true,
};

function jsonRequest(url: string, body: unknown) {
  return new Request(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("admin content API integration", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    requireAdminApi.mockResolvedValue({ ok: true, admin: editor });
    createSupabaseServerClient.mockResolvedValue({
      from: vi.fn(() => ({
        select: vi.fn(() => ({
          order: vi.fn().mockResolvedValue({ data: [{ id: "program-1" }], error: null }),
        })),
        insert: insertContent.mockImplementation((payload) => ({
          select: vi.fn(() => ({
            single: vi.fn().mockResolvedValue({
              data: { id: "program-2", ...payload },
              error: null,
            }),
          })),
        })),
      })),
    });
    recordAuditLog.mockResolvedValue(undefined);
  });

  it("requires authorization before returning content", async () => {
    const denied = Response.json({ error: "Authentication required." }, { status: 401 });
    requireAdminApi.mockResolvedValueOnce({ ok: false, response: denied });

    const response = await GET(new Request("http://localhost/api/admin/content?entity=programs"));

    expect(response.status).toBe(401);
    expect(createSupabaseServerClient).not.toHaveBeenCalled();
  });

  it("lists a valid content entity", async () => {
    const response = await GET(new Request("http://localhost/api/admin/content?entity=programs"));

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ items: [{ id: "program-1" }] });
    expect(requireAdminApi).toHaveBeenCalledWith("edit_content");
  });

  it("rejects publishing by a content editor before writing", async () => {
    const response = await POST(
      jsonRequest("http://localhost/api/admin/content", {
        entity: "programs",
        data: {
          slug: "ai-literacy",
          themeLabel: "AI Literacy",
          title: "AI Literacy Program",
          summary: "A practical introduction to responsible artificial intelligence.",
          audience: "High school students",
          status: "published",
        },
      })
    );

    expect(response.status).toBe(403);
    expect(insertContent).not.toHaveBeenCalled();
    expect(recordAuditLog).not.toHaveBeenCalled();
  });

  it("creates a valid draft and records the action", async () => {
    const response = await POST(
      jsonRequest("http://localhost/api/admin/content", {
        entity: "programs",
        data: {
          slug: "ai-literacy",
          themeLabel: "AI Literacy",
          title: "AI Literacy Program",
          summary: "A practical introduction to responsible artificial intelligence.",
          audience: "High school students",
          status: "draft",
        },
      })
    );

    expect(response.status).toBe(201);
    await expect(response.json()).resolves.toMatchObject({
      item: { id: "program-2", slug: "ai-literacy", status: "draft" },
    });
    expect(recordAuditLog).toHaveBeenCalledWith(
      expect.objectContaining({ action: "create_programs", entityId: "program-2" })
    );
  });
});
