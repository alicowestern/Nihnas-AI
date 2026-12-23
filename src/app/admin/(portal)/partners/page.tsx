import { Suspense } from "react";
import { ContentCrudClient } from "@/components/admin/ContentCrudClient";
import { fetchAdminContentItems } from "@/lib/admin/initialData";
import { requireAdminPage } from "@/lib/auth/requireAdmin";

async function AdminPartnersContent() {
  const admin = await requireAdminPage("publish_content");
  const items = await fetchAdminContentItems("partners");

  return <ContentCrudClient entity="partners" adminRole={admin.role} initialItems={items} />;
}

export default function AdminPartnersPage() {
  return (
    <Suspense fallback={null}>
      <AdminPartnersContent />
    </Suspense>
  );
}
