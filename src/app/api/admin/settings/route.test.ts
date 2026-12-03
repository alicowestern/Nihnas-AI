import { beforeEach, describe, expect, it, vi } from "vitest";

const { requireAdminApi, createSupabaseAdminClient, recordAuditLog, deleteUser, createUser } =
  vi.hoisted(() => ({
    requireAdminApi: vi.fn(),
    createSupabaseAdminClient: vi.fn(),
    recordAuditLog: vi.fn(),
    deleteUser: vi.fn(),
    createUser: vi.fn(),
  }));

vi.mock("@/lib/auth/requireAdmin", () => ({ requireAdminApi }));
vi.mock("@/lib/supabase/server", () => ({
  createSupabaseAdminClient,
  createSupabaseServerClient: vi.fn(),
}));
vi.mock("@/lib/audit", () => ({ recordAuditLog }));
vi.mock("@/lib/cache/revalidatePublic", () => ({ revalidatePublicContent: vi.fn() }));

import { POST } from "./route";

describe("admin user creation integration", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    requireAdminApi.mockResolvedValue({
      ok: true,
      admin: {
        id: "founder-1",
        email: "founder@example.org",
        fullName: "Founder",
        role: "founder",
        isActive: true,
      },
    });
    createUser.mockResolvedValue({ data: { user: { id: "auth-user-1" } }, error: null });
    deleteUser.mockResolvedValue({ error: null });
    createSupabaseAdminClient.mockReturnValue({
      auth: { admin: { createUser, deleteUser } },
      from: vi.fn(() => ({
        insert: vi.fn(() => ({
          select: vi.fn(() => ({
            single: vi.fn().mockResolvedValue({
              data: null,
              error: { message: "Admin profile insert failed." },
            }),
          })),
        })),
      })),
    });
  });

  it("removes the newly created auth user if its admin profile cannot be saved", async () => {
    const response = await POST(
      new Request("http://localhost/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "new-admin@example.org",
          fullName: "New Admin",
          role: "administrator",
          temporaryPassword: "a-long-temporary-password",
        }),
      })
    );

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({ error: "Admin profile insert failed." });
    expect(deleteUser).toHaveBeenCalledWith("auth-user-1");
    expect(recordAuditLog).not.toHaveBeenCalled();
  });

  it("reports incomplete cleanup if the auth account cannot be removed", async () => {
    deleteUser.mockResolvedValueOnce({ error: { message: "Auth service unavailable." } });

    const response = await POST(
      new Request("http://localhost/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "new-admin@example.org",
          fullName: "New Admin",
          role: "administrator",
          temporaryPassword: "a-long-temporary-password",
        }),
      })
    );

    expect(response.status).toBe(500);
    await expect(response.json()).resolves.toMatchObject({
      error: expect.stringContaining("temporary auth account could not be removed"),
    });
  });
});
