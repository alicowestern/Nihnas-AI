import "server-only";

import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection, NextResponse } from "next/server";
import {
  getVerifiedAuthClaims,
  hasSupabaseAuthCookie,
} from "@/lib/supabase/authSession";
import { getPublicSupabaseEnv } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  type AdminCapability,
  type AdminRole,
  hasCapability,
} from "./permissions";

export interface AuthenticatedAdmin {
  id: string;
  email: string;
  fullName: string;
  role: AdminRole;
  isActive: boolean;
}

export const getAuthenticatedAdmin = cache(async (): Promise<AuthenticatedAdmin | null> => {
  const cookieStore = await cookies();
  if (!hasSupabaseAuthCookie(cookieStore.getAll())) {
    return null;
  }

  const env = getPublicSupabaseEnv();
  const supabase = await createSupabaseServerClient();
  if (!env || !supabase) return null;

  const claims = await getVerifiedAuthClaims(supabase, env.url);
  const userId = claims?.sub;
  if (!userId) {
    return null;
  }

  const { data: adminRow, error: profileError } = await supabase
    .from("admin_users")
    .select("id, email, full_name, role, is_active")
    .eq("id", userId)
    .eq("is_active", true)
    .maybeSingle();

  if (profileError || !adminRow) {
    return null;
  }

  return {
    id: adminRow.id,
    email: adminRow.email,
    fullName: adminRow.full_name,
    role: adminRow.role as AdminRole,
    isActive: Boolean(adminRow.is_active),
  };
});

export async function requireAdminPage(
  requiredCapability: AdminCapability = "view_dashboard"
): Promise<AuthenticatedAdmin> {
  // Supabase Auth evaluates token expiry with Date.now(). Each route page calls
  // this helper independently, so defer the session read at this boundary.
  await connection();
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    redirect("/admin/login?reason=admin_access");
  }
  if (!hasCapability(admin.role, requiredCapability)) {
    redirect("/admin?denied=1");
  }
  return admin;
}

export async function requireAdminApi(
  requiredCapability: AdminCapability = "view_dashboard"
): Promise<
  | { ok: true; admin: AuthenticatedAdmin }
  | { ok: false; response: NextResponse }
> {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      ),
    };
  }
  if (!hasCapability(admin.role, requiredCapability)) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Insufficient permissions for this action." },
        { status: 403 }
      ),
    };
  }
  return { ok: true, admin };
}
