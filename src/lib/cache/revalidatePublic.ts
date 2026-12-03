import { revalidatePath, revalidateTag } from "next/cache";

/**
 * Expires tagged cached data immediately (`{ expire: 0 }`) and marks affected
 * public routes for revalidation so published admin changes appear on the very
 * next visit rather than serving stale-while-revalidate snapshots.
 */
export function revalidatePublicContent(tags: string[], paths: string[] = []): void {
  const uniqueTags = new Set(["public-site", ...tags]);
  for (const tag of uniqueTags) {
    revalidateTag(tag, { expire: 0 });
  }

  for (const path of new Set(paths)) {
    if (path.includes("[")) {
      revalidatePath(path, "page");
    } else {
      revalidatePath(path);
    }
  }
}
