import { Suspense } from "react";
import { SettingsUsersClient } from "@/components/admin/SettingsUsersClient";
import { fetchAdminSettingsBundle } from "@/lib/admin/initialData";
import { requireAdminPage } from "@/lib/auth/requireAdmin";

async function AdminSettingsContent() {
  const admin = await requireAdminPage("view_dashboard");
  const data = await fetchAdminSettingsBundle(admin.role);

  return <SettingsUsersClient adminRole={admin.role} initialData={data} />;
}

export default function AdminSettingsPage() {
  return (
    <Suspense fallback={null}>
      <AdminSettingsContent />
    </Suspense>
  );
}
