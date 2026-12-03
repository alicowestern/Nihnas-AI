export function getPublicSupabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (!url || !anonKey) {
    return null;
  }

  return { url, anonKey };
}

export function isSupabaseConfigured(): boolean {
  return getPublicSupabaseEnv() !== null;
}

export function getPublicStorageUrl(bucket: "public-media", path?: string | null): string | null {
  if (!path) return null;
  if (path.startsWith("http://") || path.startsWith("https://") || path.startsWith("/")) {
    return path;
  }
  const env = getPublicSupabaseEnv();
  if (!env) return null;
  const cleanPath = path.replace(/^\/+/, "");
  return `${env.url}/storage/v1/object/public/${bucket}/${cleanPath}`;
}

class NoopServerWebSocket {
  constructor() {
    throw new Error("Realtime WebSockets require Node.js 22+ or a browser environment.");
  }
}

/**
 * `@supabase/supabase-js` eagerly initializes RealtimeClient on construction and
 * throws on Node.js < 22 when `globalThis.WebSocket` is missing. Providing a lazy
 * fallback transport lets server/CLI Auth and REST queries work on Node 20 while
 * still using native `WebSocket` automatically on Node 22+, Edge, and browsers.
 */
export function getSupabaseRealtimeOptions() {
  if (typeof globalThis.WebSocket !== "undefined") {
    return undefined;
  }
  return {
    transport: NoopServerWebSocket as unknown as typeof WebSocket,
  };
}
