import { beforeEach, describe, expect, it, vi } from "vitest";

const { result } = vi.hoisted(() => ({
  result: { data: null as unknown, error: null as { message: string } | null },
}));

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ unstable_cache: (fetcher: unknown) => fetcher }));
vi.mock("@/lib/supabase/server", () => ({
  createSupabasePublicClient: () => {
    const query = {
      from: () => query,
      select: () => query,
      eq: () => query,
      in: () => query,
      order: () => query,
      maybeSingle: () => query,
      then: (resolve: (value: unknown) => unknown) => Promise.resolve(result).then(resolve),
    };
    return query;
  },
}));

import { getPublishedEventBySlug, getPublishedEvents } from "@/lib/data/publicQueries";

describe("public query failures", () => {
  beforeEach(() => {
    result.data = null;
    result.error = null;
  });

  it("throws on database errors so empty content is never cached", async () => {
    result.error = { message: "timeout" };

    await expect(getPublishedEvents()).rejects.toThrow("timeout");
    await expect(getPublishedEventBySlug("workshop")).rejects.toThrow("timeout");
  });

  it("still reports a missing event as not found", async () => {
    await expect(getPublishedEventBySlug("missing")).resolves.toBeNull();
  });
});
