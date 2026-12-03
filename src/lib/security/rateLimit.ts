import { createHmac } from "node:crypto";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

export interface RateLimitConfig {
  scope: "contact" | "registration";
  identifier: string;
  limit: number;
  windowMs: number;
}

export interface RateLimitResult {
  available: boolean;
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

const unavailableResult: RateLimitResult = {
  available: false,
  allowed: false,
  remaining: 0,
  retryAfterSeconds: 0,
};

/** Uses a shared Supabase RPC counter so limits apply across server instances. */
export async function checkRateLimit({
  scope,
  identifier,
  limit,
  windowMs,
}: RateLimitConfig): Promise<RateLimitResult> {
  const client = createSupabaseAdminClient();
  const hmacKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!client || !hmacKey) return unavailableResult;

  const identifierHash = createHmac("sha256", hmacKey).update(identifier).digest("hex");
  try {
    const { data, error } = await client.rpc("consume_api_rate_limit", {
      p_scope: scope,
      p_identifier_hash: identifierHash,
      p_limit: limit,
      p_window_seconds: Math.max(1, Math.ceil(windowMs / 1000)),
    });

    if (error) {
      console.error("Distributed rate limit check failed:", error.message);
      return unavailableResult;
    }

    const row = Array.isArray(data) ? data[0] : data;
    if (
      !row ||
      typeof row !== "object" ||
      typeof row.allowed !== "boolean" ||
      typeof row.remaining !== "number" ||
      typeof row.retry_after_seconds !== "number"
    ) {
      return unavailableResult;
    }

    return {
      available: true,
      allowed: row.allowed,
      remaining: row.remaining,
      retryAfterSeconds: row.retry_after_seconds,
    };
  } catch (error) {
    console.error(
      "Distributed rate limit request failed:",
      error instanceof Error ? error.message : "Unknown error"
    );
    return unavailableResult;
  }
}

export function extractClientIp(headers: Headers): string {
  const trustedHeader = process.env.TRUSTED_CLIENT_IP_HEADER?.trim().toLowerCase();
  if (trustedHeader === "cf-connecting-ip") {
    return headers.get(trustedHeader)?.trim() || "unknown";
  }

  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return headers.get("x-real-ip")?.trim() || "unknown";
}
