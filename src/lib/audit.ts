import "server-only";

import { createSupabaseAdminClient } from "@/lib/supabase/server";
import type { AdminRole } from "@/lib/auth/permissions";

export async function recordAuditLog(params: {
  actorId: string;
  actorEmail: string;
  actorRole: AdminRole;
  action: string;
  entityType: string;
  entityId?: string | null;
  details?: Record<string, unknown>;
}) {
  const adminClient = createSupabaseAdminClient();
  if (!adminClient) {
    console.error("Audit log skipped: service role client is not configured.", params.action);
    return;
  }

  const { error } = await adminClient.from("audit_logs").insert({
    actor_id: params.actorId,
    actor_email: params.actorEmail,
    actor_role: params.actorRole,
    action: params.action,
    entity_type: params.entityType,
    entity_id: params.entityId ?? null,
    details: params.details ?? {},
  });
  if (error) {
    console.error("Audit log write failed:", params.action, error.message);
  }
}
