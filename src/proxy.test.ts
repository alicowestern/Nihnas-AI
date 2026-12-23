import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { getClaims } = vi.hoisted(() => ({ getClaims: vi.fn() }));

vi.mock("@/lib/supabase/authSession", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/supabase/authSession")>()),
  getVerifiedAuthClaims: getClaims,
}));

import { proxy } from "./proxy";

function visit(path: string, cookie?: string) {
  return proxy(
    new NextRequest(`https://example.test${path}`, cookie ? { headers: { cookie } } : undefined)
  );
}

describe("admin proxy", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://project.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "test-key");
  });
  afterEach(() => vi.unstubAllEnvs());

  it("asks visitors without a session to sign in", async () => {
    const response = await visit("/admin");
    expect(response.headers.get("location")).toBe(
      "https://example.test/admin/login?reason=signin"
    );
  });

  it("reports a session that cannot be verified", async () => {
    getClaims.mockResolvedValue(null);
    const response = await visit("/admin", "sb-project-auth-token=invalid");
    expect(response.headers.get("location")).toBe(
      "https://example.test/admin/login?reason=session"
    );
  });
});
