import { afterEach, describe, expect, it, vi } from "vitest";
import { getSiteUrl } from "@/lib/siteUrl";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("getSiteUrl", () => {
  it("uses the configured origin and strips deployment paths", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://preview.example.org/path/");
    expect(getSiteUrl().href).toBe("https://preview.example.org/");
  });

  it("uses localhost only outside production when no origin is configured", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    vi.stubEnv("NODE_ENV", "development");
    expect(getSiteUrl().href).toBe("http://localhost:3000/");
  });

  it("fails clearly when production has no canonical origin", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    vi.stubEnv("NODE_ENV", "production");
    expect(() => getSiteUrl()).toThrow("NEXT_PUBLIC_SITE_URL must be set");
  });
});
