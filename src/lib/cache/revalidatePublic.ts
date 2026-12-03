import { revalidatePath, revalidateTag } from "next/cache";

const CLOUDFLARE_CONTEXT_SYMBOL = Symbol.for("__cloudflare-context__");

function isCloudflareWorkersRuntime(): boolean {
  if (typeof navigator !== "undefined" && navigator.userAgent === "Cloudflare-Workers") {
    return true;
  }
  return Boolean((globalThis as Record<PropertyKey, unknown>)[CLOUDFLARE_CONTEXT_SYMBOL]);
}

/**
 * Expires tagged cached data immediately (`{ expire: 0 }`) so public pages see
 * admin updates right away. Skips `revalidatePath` under Cloudflare Workers
 * where background queue HEAD self-fetches collide with Workerd's cross-request
 * promise guard; D1 tag invalidation refreshes affected routes cleanly.
 */
export function revalidatePublicContent(tags: string[], paths: string[] = []): void {
  const uniqueTags = new Set(["public-site", ...tags]);
  for (const tag of uniqueTags) {
    revalidateTag(tag, { expire: 0 });
  }

  if (!isCloudflareWorkersRuntime()) {
    for (const path of new Set(paths)) {
      if (path.includes("[")) {
        revalidatePath(path, "page");
      } else {
        revalidatePath(path);
      }
    }
  }
}
