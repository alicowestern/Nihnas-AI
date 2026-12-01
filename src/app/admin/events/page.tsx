import { Suspense } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { EventsManagerClient } from "@/components/admin/EventsManagerClient";
import { StateNotice } from "@/components/ui/StateNotice";
import { requireAdminPage } from "@/lib/auth/requireAdmin";

async function AdminEventsContent() {
  const admin = await requireAdminPage("edit_content");

  return (
    <AdminShell
      adminName={admin.fullName}
      adminEmail={admin.email}
      adminRole={admin.role}
      title="Events"
      description="Create and manage school sessions, registration windows, capacity, custom fields, and publication status."
    >
      <EventsManagerClient adminRole={admin.role} />
    </AdminShell>
  );
}

export default function AdminEventsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8">
          <StateNotice variant="loading" title="Loading events..." description="Please wait." />
        </div>
      }
    >
      <AdminEventsContent />
    </Suspense>
  );
}
