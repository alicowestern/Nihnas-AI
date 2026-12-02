import type { Metadata } from "next";
import { PageBanner } from "@/components/layout/PageBanner";
import { PartnerCallout } from "@/components/sections/PartnerCallout";
import { RegionalFocusSection } from "@/components/sections/RegionalFocusSection";
import { Container } from "@/components/ui/Container";
import { ImagePlaceholder } from "@/components/ui/ImagePlaceholder";
import {
  activityFormats,
  organizationInfo,
  pilotPlanSummary,
  visionAndMission,
} from "@/data/siteContent";
import {
  getPublicSiteSettings,
  getVerifiedImpactMetrics,
} from "@/lib/data/publicQueries";

export const metadata: Metadata = {
  title: "About Us",
  description: `Learn about ${organizationInfo.name}, our vision, mission, objectives, and youth-led AI literacy initiative for Grade 9–12 students in Mekelle and Tigray.`,
};

export default async function AboutPage() {
  const [settings, verifiedMetrics] = await Promise.all([
    getPublicSiteSettings(),
    getVerifiedImpactMetrics(),
  ]);

  return (
    <>
      <PageBanner
        eyebrow="About Us"
        title={`Who We Are at ${settings.organizationName}`}
        description="A youth-led AI Literacy & Digital Empowerment Initiative founded by Mekelle University Software Engineering students—helping high-school students in Tigray understand AI, use digital tools effectively, and build safe online habits."
      />

      <section className="bg-white py-16 sm:py-20">
        <Container>
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="text-xs font-semibold tracking-wider text-teal-700 uppercase">
                Background &amp; Rationale
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
                An Educational Initiative—Not a Commercial AI Company
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-600">
                In Tigray, the effects of conflict, educational disruption, limited
                resources, and unequal access to digital infrastructure have made it
                harder for secondary students to engage with emerging technologies. Many
                Grade 9–12 students have limited guidance on what AI is, how to use it
                for learning, and how to stay safe online.
              </p>
              <p className="mt-4 text-base leading-relaxed text-slate-600">
                Founded by Mekelle University students who experienced those challenges
                firsthand, {settings.organizationName} delivers free, accessible, and
                culturally relevant awareness sessions—prioritizing public high schools
                in Mekelle first before expanding across Tigray.
              </p>

              <div className="mt-8 rounded-lg border border-teal-700/20 bg-teal-50 p-5">
                <p className="text-sm font-semibold text-navy-900">
                  “{settings.tagline}”
                </p>
                <p className="mt-1 text-sm text-slate-700">{settings.expansionNote}</p>
              </div>
            </div>

            <div className="lg:col-span-6">
              <ImagePlaceholder
                label="Initiative Photo Placeholder — High-school students and facilitators in Mekelle"
                caption="Upload genuine photography via Admin Dashboard"
                aspectClass="aspect-[4/3]"
              />
            </div>
          </div>

          <div className="mt-16 grid gap-6 border-t border-slate-200 pt-12 md:grid-cols-2">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-6">
              <p className="text-xs font-semibold tracking-wider text-teal-700 uppercase">
                Vision Statement
              </p>
              <p className="mt-3 text-base leading-relaxed text-navy-900">
                {visionAndMission.vision}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-6">
              <p className="text-xs font-semibold tracking-wider text-teal-700 uppercase">
                Mission Statement
              </p>
              <p className="mt-3 text-base leading-relaxed text-navy-900">
                {visionAndMission.mission}
              </p>
            </div>
          </div>

          <div className="mt-14 border-t border-slate-200 pt-12">
            <p className="text-xs font-semibold tracking-wider text-teal-700 uppercase">
              Objectives
            </p>
            <h2 className="mt-2 text-2xl font-bold text-navy-900">
              General &amp; Specific Objectives
            </h2>
            <p className="mt-3 max-w-3xl text-base leading-relaxed text-slate-700">
              {visionAndMission.generalObjective}
            </p>

            <div className="mt-8 grid gap-6 md:grid-cols-2">
              {visionAndMission.specificObjectives.map((obj, index) => (
                <div
                  key={obj.title}
                  className="rounded-lg border border-slate-200 bg-white p-6"
                >
                  <span className="text-xs font-semibold text-teal-700 uppercase">
                    Objective 0{index + 1}
                  </span>
                  <h3 className="mt-1.5 text-lg font-semibold text-navy-900">
                    {obj.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {obj.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-14 border-t border-slate-200 pt-12">
            <h2 className="text-2xl font-bold text-navy-900">Project Activities</h2>
            <div className="mt-6 grid gap-6 md:grid-cols-3">
              {activityFormats.map((item) => (
                <div
                  key={item.id}
                  className="rounded-lg border border-slate-200 bg-slate-50 p-6"
                >
                  <p className="text-xs font-semibold text-teal-700 uppercase">
                    {item.cadence}
                  </p>
                  <h3 className="mt-2 text-lg font-semibold text-navy-900">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-14 border-t border-slate-200 pt-12">
            <h2 className="text-2xl font-bold text-navy-900">
              Preliminary Pilot Timeline
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-600">
              Preliminary schedule subject to school availability, team capacity, and
              available resources.
            </p>
            <div className="mt-6 grid gap-6 md:grid-cols-3">
              {pilotPlanSummary.timeline.map((step) => (
                <div
                  key={step.period}
                  className="rounded-lg border border-slate-200 bg-white p-6"
                >
                  <p className="text-xs font-semibold tracking-wider text-teal-700 uppercase">
                    {step.period}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-slate-700">
                    {step.activities}
                  </p>
                  <p className="mt-3 border-t border-slate-100 pt-3 text-xs font-medium text-navy-900">
                    Expected result: {step.expectedResult}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </Container>
      </section>

      <div id="regional-focus">
        <RegionalFocusSection
          pilotItems={settings.pilotPlanItems}
          verifiedMetrics={verifiedMetrics}
        />
      </div>

      <PartnerCallout />
    </>
  );
}
