import "server-only";

import dns from "node:dns";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { getPublicSupabaseEnv, getSupabaseRealtimeOptions } from "./env";
import { supabaseFetch } from "./fetch";

dns.setDefaultResultOrder("ipv4first");

/**
 * Stateless public client (no cookies) safe for Next.js 16 `'use cache'` scopes.
 * Only reads publicly permitted rows via RLS.
 */
export function createSupabasePublicClient() {
  const env = getPublicSupabaseEnv();
  if (!env) return null;
  const realtime = getSupabaseRealtimeOptions();
  return createClient(env.url, env.anonKey, {
    global: { fetch: supabaseFetch },
    auth: { autoRefreshToken: false, persistSession: false },
    ...(realtime ? { realtime } : {}),
  });
}

/**
 * Request-scoped SSR client using HTTP cookies for authenticated admin sessions.
 */
export async function createSupabaseServerClient() {
  const env = getPublicSupabaseEnv();
  if (!env) return null;

  const cookieStore = await cookies();
  const realtime = getSupabaseRealtimeOptions();

  return createServerClient(env.url, env.anonKey, {
    global: { fetch: supabaseFetch },
    ...(realtime ? { realtime } : {}),
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Called inside a Server Component; cookie writes are handled in proxy.ts / Route Handlers.
        }
      },
    },
  });
}

/**
 * Server-only privileged client using SUPABASE_SERVICE_ROLE_KEY.
 * Never import in client components or expose to browser.
 */
export function createSupabaseAdminClient() {
  const env = getPublicSupabaseEnv();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!env || !serviceRoleKey) {
    return null;
  }

  const realtime = getSupabaseRealtimeOptions();
  return createClient(env.url, serviceRoleKey, {
    global: { fetch: supabaseFetch },
    auth: { autoRefreshToken: false, persistSession: false },
    ...(realtime ? { realtime } : {}),
  });
}
