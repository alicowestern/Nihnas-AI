import { Suspense } from "react";
import { ContentCrudClient } from "@/components/admin/ContentCrudClient";
import { fetchAdminContentItems } from "@/lib/admin/initialData";
import { requireAdminPage } from "@/lib/auth/requireAdmin";

async function AdminTeamContent() {
  const admin = await requireAdminPage("edit_content");
  const items = await fetchAdminContentItems("team");

  return <ContentCrudClient entity="team" adminRole={admin.role} initialItems={items} />;
}

export default function AdminTeamPage() {
  return (
    <Suspense fallback={null}>
      <AdminTeamContent />
    </Suspense>
  );
}
