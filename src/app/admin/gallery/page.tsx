import { Suspense } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { ContentCrudClient } from "@/components/admin/ContentCrudClient";
import { StateNotice } from "@/components/ui/StateNotice";
import { requireAdminPage } from "@/lib/auth/requireAdmin";

async function AdminGalleryContent() {
  const admin = await requireAdminPage("edit_content");

  return (
    <AdminShell
      adminName={admin.fullName}
      adminEmail={admin.email}
      adminRole={admin.role}
      title="Gallery"
      description="Upload and publish genuine activity photos and short educational videos with captions and dates."
    >
      <ContentCrudClient entity="gallery" adminRole={admin.role} />
    </AdminShell>
  );
}

export default function AdminGalleryPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8">
          <StateNotice variant="loading" title="Loading gallery..." description="Please wait." />
        </div>
      }
    >
      <AdminGalleryContent />
    </Suspense>
  );
}
