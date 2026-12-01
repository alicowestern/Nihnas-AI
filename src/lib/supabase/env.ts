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
