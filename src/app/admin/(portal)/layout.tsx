import { Suspense, type ReactNode } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { requireAdminPage } from "@/lib/auth/requireAdmin";

async function AdminPortalShell({ children }: { children: ReactNode }) {
  const admin = await requireAdminPage("view_dashboard");

  return (
    <AdminShell
      adminName={admin.fullName}
      adminEmail={admin.email}
      adminRole={admin.role}
    >
      {children}
    </AdminShell>
  );
}

export default function AdminPortalLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-100" />}>
      <AdminPortalShell>{children}</AdminPortalShell>
    </Suspense>
  );
}
