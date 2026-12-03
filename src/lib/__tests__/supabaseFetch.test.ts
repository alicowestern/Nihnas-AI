import { describe, expect, it, vi } from "vitest";
import { createSupabaseFetch } from "@/lib/supabase/fetch";

describe("Supabase request deadlines", () => {
  it("aborts a request that exceeds its configured deadline", async () => {
    const stalledFetch: typeof fetch = vi.fn((_input, init) =>
      new Promise<Response>((_resolve, reject) => {
        const signal = init?.signal;
        if (!signal) {
          reject(new Error("Expected timeout signal."));
          return;
        }
        signal.addEventListener("abort", () => reject(signal.reason), { once: true });
      })
    );
    const fetchWithDeadline = createSupabaseFetch(stalledFetch, 5);

    await expect(fetchWithDeadline("https://supabase.example/auth/v1/token")).rejects.toMatchObject({
      name: "TimeoutError",
    });
    expect(stalledFetch).toHaveBeenCalledOnce();
  });

  it("preserves caller cancellation alongside the request deadline", async () => {
    const controller = new AbortController();
    const fetchImplementation: typeof fetch = vi.fn(async (_input, init) => {
      expect(init?.signal?.aborted).toBe(false);
      controller.abort();
      expect(init?.signal?.aborted).toBe(true);
      return new Response("ok");
    });
    const fetchWithDeadline = createSupabaseFetch(fetchImplementation, 1000);

    await expect(
      fetchWithDeadline("https://supabase.example/auth/v1/token", {
        signal: controller.signal,
      })
    ).resolves.toBeInstanceOf(Response);
  });
});
