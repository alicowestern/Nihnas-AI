import type { Metadata } from "next";
import { PageBanner } from "@/components/layout/PageBanner";
import { PartnerCallout } from "@/components/sections/PartnerCallout";
import { TeamSection } from "@/components/sections/TeamSection";
import { Container } from "@/components/ui/Container";
import { organizationInfo, teamRolesReference } from "@/data/siteContent";
import { getPublishedTeamProfiles } from "@/lib/data/publicQueries";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Our Team",
  description: `Meet the founding team of ${organizationInfo.name} (Nihnas AI) leading AI literacy across Mekelle and Tigray.`,
  path: "/team",
  keywords: ["Nihnas AI founders", "Nihnas AI team"],
});

export default async function TeamPage() {
  const team = await getPublishedTeamProfiles();

  return (
    <>
      <PageBanner
        eyebrow="Founding Leadership"
        title="Our Team"
        description="Mekelle University Software Engineering students leading free AI literacy across Mekelle and Tigray."
      />

      <TeamSection members={team} showHeading portraitSize="large" />

      <section className="border-t border-slate-200 bg-white py-14 sm:py-16">
        <Container>
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-teal-700 uppercase">
              Team Structure
            </p>
            <h2 className="mt-2 text-2xl font-bold text-navy-900">
              Team Roles &amp; Responsibilities
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Core operational roles defined in our initiative proposal for coordinating
              school visits, research, and student outreach.
            </p>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {teamRolesReference.map((item) => (
              <div
                key={item.role}
                className="rounded-lg border border-slate-200 bg-slate-50 p-6"
              >
                <h3 className="text-base font-bold text-navy-900">{item.role}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {item.duties}
                </p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <PartnerCallout />
    </>
  );
}
