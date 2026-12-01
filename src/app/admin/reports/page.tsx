import { Suspense } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { ReportsImpactClient } from "@/components/admin/ReportsImpactClient";
import { StateNotice } from "@/components/ui/StateNotice";
import { requireAdminPage } from "@/lib/auth/requireAdmin";

async function AdminReportsContent() {
  const admin = await requireAdminPage("manage_schools_reports");

  return (
    <AdminShell
      adminName={admin.fullName}
      adminEmail={admin.email}
      adminRole={admin.role}
      title="Reports & Impact Statistics"
      description="View recorded totals (schools reached, sessions conducted, attendance, registrations, certificates, feedback) and publish verified public impact metrics."
    >
      <ReportsImpactClient />
    </AdminShell>
  );
}

export default function AdminReportsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8">
          <StateNotice variant="loading" title="Loading reports..." description="Please wait." />
        </div>
      }
    >
      <AdminReportsContent />
    </Suspense>
  );
}
