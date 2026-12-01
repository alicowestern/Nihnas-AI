import type { Metadata } from "next";
import { PageBanner } from "@/components/layout/PageBanner";
import { CertificateVerifier } from "@/components/sections/CertificateVerifier";
import { Container } from "@/components/ui/Container";
import { organizationInfo } from "@/data/siteContent";

export const metadata: Metadata = {
  title: "Certificate Verification",
  description: `Verify ${organizationInfo.name} student workshop and completion certificates.`,
};

export default function CertificatesPage() {
  return (
    <>
      <PageBanner
        eyebrow="Credentials & Integrity"
        title="Certificates & Verification"
        description="Public verification for certificates issued by ንሕናስ AI following verified participation in school awareness sessions or training cohorts."
      />

      <section className="bg-white py-14 sm:py-16">
        <Container>
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-5">
              <h2 className="text-2xl font-bold text-navy-900">
                How Certificate Verification Works
              </h2>
              <p className="text-sm leading-relaxed text-slate-600">
                When high-school students or educators complete eligible ንሕናስ AI
                sessions or workshops, administrators can issue an official certificate
                with a unique verification code.
              </p>

              <ol className="space-y-3 border-t border-slate-200 pt-5 text-sm text-slate-700">
                <li>
                  <span className="font-semibold text-navy-900">1. Locate the ID: </span>
                  Find the Certificate ID printed at the bottom or corner of the
                  certificate.
                </li>
                <li>
                  <span className="font-semibold text-navy-900">2. Submit Lookup: </span>
                  Enter the ID into the verification field on this page.
                </li>
                <li>
                  <span className="font-semibold text-navy-900">
                    3. Confirm Details:{" "}
                  </span>
                  Once connected in Part 3, verified records will display the
                  participant name, session title, host school, and issue date.
                </li>
              </ol>
            </div>

            <div className="lg:col-span-7">
              <CertificateVerifier />
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
