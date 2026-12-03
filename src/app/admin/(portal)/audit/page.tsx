import { Suspense } from "react";
import { AuditLogClient } from "@/components/admin/AuditLogClient";
import { fetchAdminAuditLogs } from "@/lib/admin/initialData";
import { requireAdminPage } from "@/lib/auth/requireAdmin";

async function AdminAuditContent() {
  await requireAdminPage("view_audit_logs");
  const logs = await fetchAdminAuditLogs();

  return <AuditLogClient initialLogs={logs} />;
}

export default function AdminAuditPage() {
  return (
    <Suspense fallback={null}>
      <AdminAuditContent />
    </Suspense>
  );
}
