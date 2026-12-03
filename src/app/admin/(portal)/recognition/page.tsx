import { Suspense } from "react";
import { RecognitionManagerClient } from "@/components/admin/RecognitionManagerClient";
import { fetchAdminRecognitions } from "@/lib/admin/initialData";
import { requireAdminPage } from "@/lib/auth/requireAdmin";

async function AdminRecognitionContent() {
  const admin = await requireAdminPage("edit_content");
  const items = await fetchAdminRecognitions();

  return <RecognitionManagerClient adminRole={admin.role} initialItems={items} />;
}

export default function AdminRecognitionPage() {
  return (
    <Suspense fallback={null}>
      <AdminRecognitionContent />
    </Suspense>
  );
}
