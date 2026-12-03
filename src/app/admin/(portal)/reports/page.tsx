import { Suspense } from "react";
import { ReportsImpactClient } from "@/components/admin/ReportsImpactClient";
import { fetchAdminSchoolsAndReports } from "@/lib/admin/initialData";
import { requireAdminPage } from "@/lib/auth/requireAdmin";

async function AdminReportsContent() {
  await requireAdminPage("manage_schools_reports");
  const data = await fetchAdminSchoolsAndReports();

  return <ReportsImpactClient initialData={data} />;
}

export default function AdminReportsPage() {
  return (
    <Suspense fallback={null}>
      <AdminReportsContent />
    </Suspense>
  );
}
