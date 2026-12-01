import { Suspense } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { SettingsUsersClient } from "@/components/admin/SettingsUsersClient";
import { StateNotice } from "@/components/ui/StateNotice";
import { requireAdminPage } from "@/lib/auth/requireAdmin";

async function AdminSettingsContent() {
  const admin = await requireAdminPage("view_dashboard");

  return (
    <AdminShell
      adminName={admin.fullName}
      adminEmail={admin.email}
      adminRole={admin.role}
      title="Admin Users & Settings"
      description="Manage official branding, logo, hero copy, contact details, inquiries, and (for Founder only) admin roles."
    >
      <SettingsUsersClient adminRole={admin.role} />
    </AdminShell>
  );
}

export default function AdminSettingsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8">
          <StateNotice variant="loading" title="Loading settings..." description="Please wait." />
        </div>
      }
    >
      <AdminSettingsContent />
    </Suspense>
  );
}
