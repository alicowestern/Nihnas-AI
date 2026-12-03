"use client";

import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { StateNotice } from "@/components/ui/StateNotice";
import { readApiResponse } from "@/lib/api/response";

interface AuditRow {
  id: string;
  actor_email: string | null;
  actor_role: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  details: Record<string, unknown>;
  created_at: string;
}

export function AuditLogClient({ initialLogs }: { initialLogs?: AuditRow[] } = {}) {
  const [logs, setLogs] = useState<AuditRow[]>(initialLogs ?? []);
  const [loading, setLoading] = useState(initialLogs === undefined);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialLogs !== undefined) return;
    async function load() {
      try {
        const res = await fetch("/api/admin/audit");
        const data = await readApiResponse<{ error?: string; logs?: AuditRow[] }>(res);
        if (!res.ok) setError(data.error || "Unable to load audit log.");
        else setLogs(data.logs ?? []);
      } catch {
        setError("Network error.");
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, [initialLogs]);

  if (loading) {
    return null;
  }

  if (error) {
    return <StateNotice variant="error" title="Error" description={error} />;
  }

  if (logs.length === 0) {
    return (
      <StateNotice
        variant="empty"
        title="No audit events recorded yet"
        description="Important administrative actions (publishing, role changes, certificate issuance, registration reviews, and uploads) are logged here."
      />
    );
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-white">
      <div className="divide-y divide-slate-100">
        {logs.map((log) => (
          <div
            key={log.id}
            className="flex flex-col justify-between gap-2 p-4 text-sm sm:flex-row sm:items-center"
          >
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="navy">{log.action}</Badge>
                <span className="font-mono text-xs text-teal-800">
                  {log.entity_type}
                </span>
                {log.entity_id ? (
                  <span className="font-mono text-xs text-slate-400">
                    #{log.entity_id.slice(0, 8)}
                  </span>
                ) : null}
              </div>
              <p className="mt-1 text-xs text-slate-600">
                Actor: {log.actor_email ?? "system"} ({log.actor_role ?? "n/a"})
              </p>
            </div>
            <span className="shrink-0 text-xs text-slate-500">
              {new Date(log.created_at).toLocaleString()}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
