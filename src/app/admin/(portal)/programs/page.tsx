import { Suspense } from "react";
import { ContentCrudClient } from "@/components/admin/ContentCrudClient";
import { fetchAdminContentItems } from "@/lib/admin/initialData";
import { requireAdminPage } from "@/lib/auth/requireAdmin";

async function AdminProgramsContent() {
  const admin = await requireAdminPage("edit_content");
  const items = await fetchAdminContentItems("programs");

  return <ContentCrudClient entity="programs" adminRole={admin.role} initialItems={items} />;
}

export default function AdminProgramsPage() {
  return (
    <Suspense fallback={null}>
      <AdminProgramsContent />
    </Suspense>
  );
}
