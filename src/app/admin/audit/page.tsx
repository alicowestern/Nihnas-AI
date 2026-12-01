import { Suspense } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { AuditLogClient } from "@/components/admin/AuditLogClient";
import { StateNotice } from "@/components/ui/StateNotice";
import { requireAdminPage } from "@/lib/auth/requireAdmin";

async function AdminAuditContent() {
  const admin = await requireAdminPage("view_audit_logs");

  return (
    <AdminShell
      adminName={admin.fullName}
      adminEmail={admin.email}
      adminRole={admin.role}
      title="Audit & Activity Log"
      description="Chronological record of administrative updates, uploads, reviews, role changes, and certificate actions."
    >
      <AuditLogClient />
    </AdminShell>
  );
}

export default function AdminAuditPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8">
          <StateNotice variant="loading" title="Loading audit logs..." description="Please wait." />
        </div>
      }
    >
      <AdminAuditContent />
    </Suspense>
  );
}
