import { Suspense } from "react";
import { EventsManagerClient } from "@/components/admin/EventsManagerClient";
import { fetchAdminContentItems } from "@/lib/admin/initialData";
import { requireAdminPage } from "@/lib/auth/requireAdmin";

async function AdminEventsContent() {
  const admin = await requireAdminPage("edit_content");
  const events = await fetchAdminContentItems("events");

  return <EventsManagerClient adminRole={admin.role} initialEvents={events} />;
}

export default function AdminEventsPage() {
  return (
    <Suspense fallback={null}>
      <AdminEventsContent />
    </Suspense>
  );
}
