import { Suspense } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { ContentCrudClient } from "@/components/admin/ContentCrudClient";
import { StateNotice } from "@/components/ui/StateNotice";
import { requireAdminPage } from "@/lib/auth/requireAdmin";

async function AdminAnnouncementsContent() {
  const admin = await requireAdminPage("edit_content");

  return (
    <AdminShell
      adminName={admin.fullName}
      adminEmail={admin.email}
      adminRole={admin.role}
      title="Announcements"
      description="Draft, review, and publish official announcements with images, optional file attachments, and related event links."
    >
      <ContentCrudClient entity="announcements" adminRole={admin.role} />
    </AdminShell>
  );
}

export default function AdminAnnouncementsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8">
          <StateNotice variant="loading" title="Loading announcements..." description="Please wait." />
        </div>
      }
    >
      <AdminAnnouncementsContent />
    </Suspense>
  );
}
