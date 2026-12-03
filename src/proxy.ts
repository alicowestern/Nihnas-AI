import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import {
  getVerifiedAuthClaims,
  hasSupabaseAuthCookie,
} from "@/lib/supabase/authSession";
import { getPublicSupabaseEnv, getSupabaseRealtimeOptions } from "@/lib/supabase/env";

/**
 * Next.js 16 Proxy for refreshing Supabase Auth session cookies and redirecting
 * unauthenticated /admin requests to /admin/login at the edge.
 * Full RBAC and active-admin checks still run inside every server page & API route.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const response = NextResponse.next({
    request: { headers: request.headers },
  });

  const isAdminRoute =
    pathname.startsWith("/admin") && !pathname.startsWith("/admin/login");

  if (!isAdminRoute) {
    return response;
  }

  const env = getPublicSupabaseEnv();
  if (!env || !hasSupabaseAuthCookie(request.cookies.getAll())) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }

  const realtime = getSupabaseRealtimeOptions();
  const supabase = createServerClient(env.url, env.anonKey, {
    ...(realtime ? { realtime } : {}),
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
      },
    },
  });

  const claims = await getVerifiedAuthClaims(supabase, env.url);

  if (!claims) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }

  return response;
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
