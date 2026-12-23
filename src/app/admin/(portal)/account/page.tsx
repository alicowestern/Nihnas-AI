import { Suspense } from "react";
import { ChangePasswordForm } from "@/components/admin/ChangePasswordForm";
import { requireAdminPage } from "@/lib/auth/requireAdmin";

async function AdminAccountContent() {
  const admin = await requireAdminPage("view_dashboard");

  return (
    <div className="max-w-md rounded-lg border border-slate-200 bg-white p-6">
      <ChangePasswordForm email={admin.email} />
    </div>
  );
}

export default function AdminAccountPage() {
  return (
    <Suspense fallback={null}>
      <AdminAccountContent />
    </Suspense>
  );
}
