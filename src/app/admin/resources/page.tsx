import { Suspense } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { ContentCrudClient } from "@/components/admin/ContentCrudClient";
import { StateNotice } from "@/components/ui/StateNotice";
import { requireAdminPage } from "@/lib/auth/requireAdmin";

async function AdminResourcesContent() {
  const admin = await requireAdminPage("edit_content");

  return (
    <AdminShell
      adminName={admin.fullName}
      adminEmail={admin.email}
      adminRole={admin.role}
      title="Resources"
      description="Upload and organize educational PDFs, worksheets, presentation decks, and curated study links."
    >
      <ContentCrudClient entity="resources" adminRole={admin.role} />
    </AdminShell>
  );
}

export default function AdminResourcesPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8">
          <StateNotice variant="loading" title="Loading resources..." description="Please wait." />
        </div>
      }
    >
      <AdminResourcesContent />
    </Suspense>
  );
}
