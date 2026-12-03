import { Suspense } from "react";
import { ContentCrudClient } from "@/components/admin/ContentCrudClient";
import { fetchAdminContentItems } from "@/lib/admin/initialData";
import { requireAdminPage } from "@/lib/auth/requireAdmin";

async function AdminGalleryContent() {
  const admin = await requireAdminPage("edit_content");
  const items = await fetchAdminContentItems("gallery");

  return <ContentCrudClient entity="gallery" adminRole={admin.role} initialItems={items} />;
}

export default function AdminGalleryPage() {
  return (
    <Suspense fallback={null}>
      <AdminGalleryContent />
    </Suspense>
  );
}
