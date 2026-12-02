import { Suspense } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { RecognitionManagerClient } from "@/components/admin/RecognitionManagerClient";
import { StateNotice } from "@/components/ui/StateNotice";
import { requireAdminPage } from "@/lib/auth/requireAdmin";

async function AdminRecognitionContent() {
  const admin = await requireAdminPage("edit_content");

  return (
    <AdminShell
      adminName={admin.fullName}
      adminEmail={admin.email}
      adminRole={admin.role}
      title="School Recognition"
      description="Upload and publish certificates of appreciation, recognition letters, and awards received from schools for ንሕናስ AI's free student sessions."
    >
      <RecognitionManagerClient adminRole={admin.role} />
    </AdminShell>
  );
}

export default function AdminRecognitionPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8">
          <StateNotice
            variant="loading"
            title="Loading school recognition..."
            description="Please wait."
          />
        </div>
      }
    >
      <AdminRecognitionContent />
    </Suspense>
  );
}
