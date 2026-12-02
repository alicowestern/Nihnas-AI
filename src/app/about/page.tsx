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
  description: `Learn about ${organizationInfo.name}, our vision, mission, objectives, and free AI literacy initiative in Mekelle and Tigray.`,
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
        description="A youth-led AI Literacy & Digital Empowerment Initiative founded by Mekelle University students—offering free AI education for Grade 9–12 students in Tigray."
      />

      <section className="bg-white py-16 sm:py-20">
        <Container>
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="text-xs font-semibold tracking-wider text-teal-700 uppercase">
                Background &amp; Purpose
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
                An Educational Initiative—Not a Commercial AI Company
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-600">
                Many high-school students in Tigray have limited access to practical AI
                literacy, digital study tools, and online safety guidance. Founded by
                Mekelle University Software Engineering students,{" "}
                {settings.organizationName} delivers free, accessible sessions—starting
                with public high schools in Mekelle first.
              </p>

              <div className="mt-6 rounded-lg border border-teal-700/20 bg-teal-50 p-5">
                <p className="text-sm font-semibold text-navy-900">
                  “{settings.tagline}”
                </p>
                <p className="mt-1 text-sm text-slate-700">{settings.expansionNote}</p>
              </div>
            </div>

            <div className="lg:col-span-6">
              <ImagePlaceholder
                label="Initiative Photo — High-school students and facilitators in Mekelle"
                aspectClass="aspect-[4/3]"
              />
            </div>
          </div>

          <div className="mt-14 grid gap-6 border-t border-slate-200 pt-10 md:grid-cols-2">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-6">
              <p className="text-xs font-semibold tracking-wider text-teal-700 uppercase">
                Vision
              </p>
              <p className="mt-2.5 text-base leading-relaxed text-navy-900">
                {visionAndMission.vision}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-6">
              <p className="text-xs font-semibold tracking-wider text-teal-700 uppercase">
                Mission
              </p>
              <p className="mt-2.5 text-base leading-relaxed text-navy-900">
                {visionAndMission.mission}
              </p>
            </div>
          </div>

          <div className="mt-14 border-t border-slate-200 pt-10">
            <p className="text-xs font-semibold tracking-wider text-teal-700 uppercase">
              Objectives
            </p>
            <h2 className="mt-2 text-2xl font-bold text-navy-900">
              Core Initiative Goals
            </h2>
            <p className="mt-2 max-w-3xl text-sm text-slate-600">
              {visionAndMission.generalObjective}
            </p>

            <div className="mt-6 grid gap-5 md:grid-cols-2">
              {visionAndMission.specificObjectives.map((obj, index) => (
                <div
                  key={obj.title}
                  className="rounded-lg border border-slate-200 bg-white p-5"
                >
                  <span className="text-xs font-semibold text-teal-700 uppercase">
                    0{index + 1}
                  </span>
                  <h3 className="mt-1 text-base font-semibold text-navy-900">
                    {obj.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-600">{obj.detail}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-14 border-t border-slate-200 pt-10">
            <h2 className="text-2xl font-bold text-navy-900">Project Activities</h2>
            <div className="mt-6 grid gap-6 md:grid-cols-3">
              {activityFormats.map((item) => (
                <div
                  key={item.id}
                  className="rounded-lg border border-slate-200 bg-slate-50 p-5"
                >
                  <p className="text-xs font-semibold text-teal-700 uppercase">
                    {item.cadence}
                  </p>
                  <h3 className="mt-1.5 text-base font-semibold text-navy-900">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-600">{item.description}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-14 border-t border-slate-200 pt-10">
            <h2 className="text-2xl font-bold text-navy-900">
              Preliminary Pilot Timeline
            </h2>
            <div className="mt-6 grid gap-6 md:grid-cols-3">
              {pilotPlanSummary.timeline.map((step) => (
                <div
                  key={step.period}
                  className="rounded-lg border border-slate-200 bg-white p-5"
                >
                  <p className="text-xs font-semibold tracking-wider text-teal-700 uppercase">
                    {step.period}
                  </p>
                  <p className="mt-2 text-sm text-slate-700">{step.activities}</p>
                  <p className="mt-2.5 border-t border-slate-100 pt-2.5 text-xs font-medium text-navy-900">
                    Result: {step.expectedResult}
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
