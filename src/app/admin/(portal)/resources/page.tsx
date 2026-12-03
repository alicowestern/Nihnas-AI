import { Suspense } from "react";
import { ContentCrudClient } from "@/components/admin/ContentCrudClient";
import { fetchAdminContentItems } from "@/lib/admin/initialData";
import { requireAdminPage } from "@/lib/auth/requireAdmin";

async function AdminResourcesContent() {
  const admin = await requireAdminPage("edit_content");
  const items = await fetchAdminContentItems("resources");

  return <ContentCrudClient entity="resources" adminRole={admin.role} initialItems={items} />;
}

export default function AdminResourcesPage() {
  return (
    <Suspense fallback={null}>
      <AdminResourcesContent />
    </Suspense>
  );
}
