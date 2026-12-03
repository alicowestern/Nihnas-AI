import { Suspense } from "react";
import { SchoolsActivityClient } from "@/components/admin/SchoolsActivityClient";
import { fetchAdminSchoolsAndReports } from "@/lib/admin/initialData";
import { requireAdminPage } from "@/lib/auth/requireAdmin";

async function AdminSchoolsContent() {
  await requireAdminPage("manage_schools_reports");
  const data = await fetchAdminSchoolsAndReports();

  return <SchoolsActivityClient initialRecords={data.schools} />;
}

export default function AdminSchoolsPage() {
  return (
    <Suspense fallback={null}>
      <AdminSchoolsContent />
    </Suspense>
  );
}
