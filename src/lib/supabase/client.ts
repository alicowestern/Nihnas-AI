"use client";

import { createBrowserClient } from "@supabase/ssr";
import { getPublicSupabaseEnv } from "./env";
import { supabaseFetch } from "./fetch";

export function createSupabaseBrowserClient() {
  const env = getPublicSupabaseEnv();
  if (!env) {
    return null;
  }
  return createBrowserClient(env.url, env.anonKey, {
    global: { fetch: supabaseFetch },
  });
}
