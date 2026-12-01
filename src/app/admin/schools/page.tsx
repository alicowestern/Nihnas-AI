import { Suspense } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { SchoolsActivityClient } from "@/components/admin/SchoolsActivityClient";
import { StateNotice } from "@/components/ui/StateNotice";
import { requireAdminPage } from "@/lib/auth/requireAdmin";

async function AdminSchoolsContent() {
  const admin = await requireAdminPage("manage_schools_reports");

  return (
    <AdminShell
      adminName={admin.fullName}
      adminEmail={admin.email}
      adminRole={admin.role}
      title="Schools & Activity Records"
      description="Record school visits, session dates, verified attendance totals, activity reports, and pre/post-session questionnaire summaries."
    >
      <SchoolsActivityClient />
    </AdminShell>
  );
}

export default function AdminSchoolsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8">
          <StateNotice variant="loading" title="Loading school records..." description="Please wait." />
        </div>
      }
    >
      <AdminSchoolsContent />
    </Suspense>
  );
}
