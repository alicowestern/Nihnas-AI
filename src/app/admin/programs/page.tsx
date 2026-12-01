import { Suspense } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { ContentCrudClient } from "@/components/admin/ContentCrudClient";
import { StateNotice } from "@/components/ui/StateNotice";
import { requireAdminPage } from "@/lib/auth/requireAdmin";

async function AdminProgramsContent() {
  const admin = await requireAdminPage("edit_content");

  return (
    <AdminShell
      adminName={admin.fullName}
      adminEmail={admin.email}
      adminRole={admin.role}
      title="Programs"
      description="Manage learning themes, curriculum outcomes, audience tags, and publication status."
    >
      <ContentCrudClient entity="programs" adminRole={admin.role} />
    </AdminShell>
  );
}

export default function AdminProgramsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8">
          <StateNotice variant="loading" title="Loading programs..." description="Please wait." />
        </div>
      }
    >
      <AdminProgramsContent />
    </Suspense>
  );
}
