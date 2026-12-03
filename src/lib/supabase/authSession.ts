import type { JwtPayload, SupabaseClient } from "@supabase/supabase-js";
import { supabaseFetch } from "./fetch";

const JWKS_TTL_MS = 10 * 60 * 1000;

interface CachedJwks {
  url: string;
  keys: JsonWebKey[];
  fetchedAt: number;
}

let cachedJwks: CachedJwks | null = null;
let inFlightJwks: Promise<JsonWebKey[] | null> | null = null;

/**
 * Checks quickly whether any Supabase SSR auth-token cookie is present on a request
 * so unauthenticated requests never trigger a remote Auth round-trip.
 */
export function hasSupabaseAuthCookie(cookies: { name: string; value: string }[]): boolean {
  return cookies.some(
    (cookie) =>
      cookie.name.startsWith("sb-") &&
      cookie.name.includes("-auth-token") &&
      cookie.value.length > 0
  );
}

async function getProcessCachedJwks(supabaseUrl: string): Promise<JsonWebKey[] | null> {
  const now = performance.now();
  if (
    cachedJwks &&
    cachedJwks.url === supabaseUrl &&
    cachedJwks.fetchedAt + JWKS_TTL_MS > now
  ) {
    return cachedJwks.keys;
  }

  if (inFlightJwks) {
    return inFlightJwks;
  }

  inFlightJwks = (async () => {
    try {
      const response = await supabaseFetch(`${supabaseUrl}/auth/v1/.well-known/jwks.json`, {
        cache: "no-store",
      });
      if (!response.ok) return null;
      const body = (await response.json()) as { keys?: JsonWebKey[] };
      if (!Array.isArray(body.keys) || body.keys.length === 0) {
        return null;
      }
      cachedJwks = {
        url: supabaseUrl,
        keys: body.keys,
        fetchedAt: performance.now(),
      };
      return body.keys;
    } catch {
      return null;
    } finally {
      inFlightJwks = null;
    }
  })();

  return inFlightJwks;
}

/**
 * Verifies the active Supabase JWT locally using a process-cached JWKS (falling back
 * automatically to Supabase Auth if symmetric HS keys or missing JWKS apply).
 */
export async function getVerifiedAuthClaims(
  supabase: SupabaseClient,
  supabaseUrl: string
): Promise<JwtPayload | null> {
  const keys = await getProcessCachedJwks(supabaseUrl);
  const { data, error } = await supabase.auth.getClaims(
    undefined,
    keys ? { jwks: { keys: keys as never } } : undefined
  );

  if (error || !data?.claims) {
    return null;
  }

  return data.claims;
}
