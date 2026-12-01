import { Suspense } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { RegistrationsManagerClient } from "@/components/admin/RegistrationsManagerClient";
import { StateNotice } from "@/components/ui/StateNotice";
import { requireAdminPage } from "@/lib/auth/requireAdmin";

async function AdminRegistrationsContent() {
  const admin = await requireAdminPage("manage_registrations");

  return (
    <AdminShell
      adminName={admin.fullName}
      adminEmail={admin.email}
      adminRole={admin.role}
      title="Registration Submissions"
      description="Private student event registrations—accessible strictly to Administrators and the Founder. Approve, waitlist, reject, filter, and export CSV lists."
    >
      <RegistrationsManagerClient />
    </AdminShell>
  );
}

export default function AdminRegistrationsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8">
          <StateNotice variant="loading" title="Loading registrations..." description="Please wait." />
        </div>
      }
    >
      <AdminRegistrationsContent />
    </Suspense>
  );
}
