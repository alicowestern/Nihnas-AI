import { beforeEach, describe, expect, it, vi } from "vitest";

const { requireAdminApi, createSupabaseServerClient, recordAuditLog, revalidatePublicContent, remove, update } =
  vi.hoisted(() => ({
    requireAdminApi: vi.fn(),
    createSupabaseServerClient: vi.fn(),
    recordAuditLog: vi.fn(),
    revalidatePublicContent: vi.fn(),
    remove: vi.fn(),
    update: vi.fn(),
  }));

vi.mock("@/lib/auth/requireAdmin", () => ({ requireAdminApi }));
vi.mock("@/lib/supabase/server", () => ({ createSupabaseServerClient }));
vi.mock("@/lib/audit", () => ({ recordAuditLog }));
vi.mock("@/lib/cache/revalidatePublic", () => ({ revalidatePublicContent }));

import { DELETE } from "./route";

const admin = {
  id: "admin-1",
  email: "admin@example.org",
  fullName: "Admin",
  role: "admin" as const,
  isActive: true,
};

describe("admin recognition deletion API", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    requireAdminApi.mockResolvedValue({ ok: true, admin });
    remove.mockReturnValue({ eq: vi.fn().mockResolvedValue({ error: null }) });
    update.mockReturnValue({ eq: vi.fn().mockResolvedValue({ error: null }) });
    createSupabaseServerClient.mockResolvedValue({
      from: vi.fn(() => ({ delete: remove, update })),
    });
    recordAuditLog.mockResolvedValue(undefined);
  });

  it("permanently deletes a recognition only when explicitly requested and audits it", async () => {
    const response = await DELETE(
      new Request("http://localhost/api/admin/recognition?id=rec-1&hard=true", {
        method: "DELETE",
      })
    );

    expect(response.status).toBe(200);
    expect(remove).toHaveBeenCalledOnce();
    expect(update).not.toHaveBeenCalled();
    expect(recordAuditLog).toHaveBeenCalledWith(
      expect.objectContaining({ action: "delete_school_recognition", entityId: "rec-1" })
    );
  });

  it("archives recognition by default to preserve its history", async () => {
    const response = await DELETE(
      new Request("http://localhost/api/admin/recognition?id=rec-1", {
        method: "DELETE",
      })
    );

    expect(response.status).toBe(200);
    expect(remove).not.toHaveBeenCalled();
    expect(update).toHaveBeenCalledWith({ status: "archived", updated_by: admin.id });
    expect(recordAuditLog).toHaveBeenCalledWith(
      expect.objectContaining({ action: "archive_school_recognition", entityId: "rec-1" })
    );
  });
});
