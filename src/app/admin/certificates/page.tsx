import { Suspense } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { CertificatesManagerClient } from "@/components/admin/CertificatesManagerClient";
import { StateNotice } from "@/components/ui/StateNotice";
import { requireAdminPage } from "@/lib/auth/requireAdmin";

async function AdminCertificatesContent() {
  const admin = await requireAdminPage("manage_certificates");

  return (
    <AdminShell
      adminName={admin.fullName}
      adminEmail={admin.email}
      adminRole={admin.role}
      title="Certificates"
      description="Upload existing certificate files into private storage, store verification metadata, and manage revocation."
    >
      <CertificatesManagerClient />
    </AdminShell>
  );
}

export default function AdminCertificatesPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8">
          <StateNotice variant="loading" title="Loading certificates..." description="Please wait." />
        </div>
      }
    >
      <AdminCertificatesContent />
    </Suspense>
  );
}
