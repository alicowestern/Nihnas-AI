import { beforeEach, describe, expect, it, vi } from "vitest";

const { createSupabaseAdminClient, rpc } = vi.hoisted(() => ({
  createSupabaseAdminClient: vi.fn(),
  rpc: vi.fn(),
}));

vi.mock("@/lib/supabase/server", () => ({ createSupabaseAdminClient }));

import { checkRateLimit, extractClientIp } from "@/lib/security/rateLimit";

describe("distributed public rate limits", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv("TRUSTED_CLIENT_IP_HEADER", "");
    process.env.SUPABASE_SERVICE_ROLE_KEY = "test-service-role-secret";
    createSupabaseAdminClient.mockReturnValue({ rpc });
  });

  it("passes only a keyed identifier digest to the shared RPC", async () => {
    rpc.mockResolvedValue({
      data: [{ allowed: false, remaining: 0, retry_after_seconds: 42 }],
      error: null,
    });

    await expect(
      checkRateLimit({
        scope: "registration",
        identifier: "203.0.113.12",
        limit: 5,
        windowMs: 600_000,
      })
    ).resolves.toEqual({
      available: true,
      allowed: false,
      remaining: 0,
      retryAfterSeconds: 42,
    });

    const args = rpc.mock.calls[0]?.[1];
    expect(rpc).toHaveBeenCalledWith("consume_api_rate_limit", expect.any(Object));
    expect(args.p_scope).toBe("registration");
    expect(args.p_identifier_hash).toMatch(/^[0-9a-f]{64}$/);
    expect(args.p_identifier_hash).not.toContain("203.0.113.12");
    expect(args.p_window_seconds).toBe(600);
  });

  it("fails closed when the rate limit store is unavailable", async () => {
    rpc.mockResolvedValue({ data: null, error: { message: "database unavailable" } });

    await expect(
      checkRateLimit({ scope: "contact", identifier: "unknown", limit: 5, windowMs: 600_000 })
    ).resolves.toMatchObject({ available: false, allowed: false });
  });

  it("uses the first address from the trusted proxy chain", () => {
    expect(
      extractClientIp(new Headers({ "x-forwarded-for": "203.0.113.12, 10.0.0.2" }))
    ).toBe("203.0.113.12");
  });

  it("uses Cloudflare's edge-provided client IP when configured", () => {
    process.env.TRUSTED_CLIENT_IP_HEADER = "cf-connecting-ip";
    expect(
      extractClientIp(
        new Headers({
          "cf-connecting-ip": "198.51.100.7",
          "x-forwarded-for": "203.0.113.99, 198.51.100.7",
        })
      )
    ).toBe("198.51.100.7");
    expect(extractClientIp(new Headers({ "x-forwarded-for": "203.0.113.99" }))).toBe(
      "unknown"
    );
  });
});
