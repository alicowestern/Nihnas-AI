import { Suspense } from "react";
import { ContentCrudClient } from "@/components/admin/ContentCrudClient";
import { fetchAdminContentItems } from "@/lib/admin/initialData";
import { requireAdminPage } from "@/lib/auth/requireAdmin";

async function AdminAnnouncementsContent() {
  const admin = await requireAdminPage("edit_content");
  const items = await fetchAdminContentItems("announcements");

  return (
    <ContentCrudClient entity="announcements" adminRole={admin.role} initialItems={items} />
  );
}

export default function AdminAnnouncementsPage() {
  return (
    <Suspense fallback={null}>
      <AdminAnnouncementsContent />
    </Suspense>
  );
}
