import { Suspense } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { ContentCrudClient } from "@/components/admin/ContentCrudClient";
import { StateNotice } from "@/components/ui/StateNotice";
import { requireAdminPage } from "@/lib/auth/requireAdmin";

async function AdminTeamContent() {
  const admin = await requireAdminPage("edit_content");

  return (
    <AdminShell
      adminName={admin.fullName}
      adminEmail={admin.email}
      adminRole={admin.role}
      title="Public Team Profiles & Roles"
      description="Track and manage up to five founding/team profiles and proposal roles (Initiative Lead & Partnership Manager, Presenter, Content Creator, Researcher)."
    >
      <ContentCrudClient entity="team" adminRole={admin.role} />
    </AdminShell>
  );
}

export default function AdminTeamPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8">
          <StateNotice variant="loading" title="Loading team profiles..." description="Please wait." />
        </div>
      }
    >
      <AdminTeamContent />
    </Suspense>
  );
}
