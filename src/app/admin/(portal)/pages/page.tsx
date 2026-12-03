import { Suspense } from "react";
import { ContentCrudClient } from "@/components/admin/ContentCrudClient";
import { fetchAdminContentItems } from "@/lib/admin/initialData";
import { requireAdminPage } from "@/lib/auth/requireAdmin";

async function AdminPagesContent() {
  const admin = await requireAdminPage("edit_content");
  const items = await fetchAdminContentItems("pages");

  return <ContentCrudClient entity="pages" adminRole={admin.role} initialItems={items} />;
}

export default function AdminPagesPage() {
  return (
    <Suspense fallback={null}>
      <AdminPagesContent />
    </Suspense>
  );
}
