import { Suspense } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { ContentCrudClient } from "@/components/admin/ContentCrudClient";
import { StateNotice } from "@/components/ui/StateNotice";
import { requireAdminPage } from "@/lib/auth/requireAdmin";

async function AdminPagesContent() {
  const admin = await requireAdminPage("edit_content");

  return (
    <AdminShell
      adminName={admin.fullName}
      adminEmail={admin.email}
      adminRole={admin.role}
      title="Website Pages & Content"
      description="Create, preview, submit for review, publish, or archive editable website page sections."
    >
      <ContentCrudClient entity="pages" adminRole={admin.role} />
    </AdminShell>
  );
}

export default function AdminPagesPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8">
          <StateNotice variant="loading" title="Loading pages editor..." description="Please wait." />
        </div>
      }
    >
      <AdminPagesContent />
    </Suspense>
  );
}
