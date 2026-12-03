import { Suspense } from "react";
import { SchoolsActivityClient } from "@/components/admin/SchoolsActivityClient";
import { fetchAdminSchoolRecords } from "@/lib/admin/initialData";
import { requireAdminPage } from "@/lib/auth/requireAdmin";

async function AdminSchoolsContent() {
  await requireAdminPage("manage_schools_reports");
  const records = await fetchAdminSchoolRecords();

  return <SchoolsActivityClient initialRecords={records} />;
}

export default function AdminSchoolsPage() {
  return (
    <Suspense fallback={null}>
      <AdminSchoolsContent />
    </Suspense>
  );
}
