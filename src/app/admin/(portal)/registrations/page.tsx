import { Suspense } from "react";
import { RegistrationsManagerClient } from "@/components/admin/RegistrationsManagerClient";
import { fetchAdminRegistrations } from "@/lib/admin/initialData";
import { requireAdminPage } from "@/lib/auth/requireAdmin";

async function AdminRegistrationsContent() {
  await requireAdminPage("manage_registrations");
  const items = await fetchAdminRegistrations();

  return <RegistrationsManagerClient initialItems={items} />;
}

export default function AdminRegistrationsPage() {
  return (
    <Suspense fallback={null}>
      <AdminRegistrationsContent />
    </Suspense>
  );
}
