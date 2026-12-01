import type { Metadata } from "next";
import { PageBanner } from "@/components/layout/PageBanner";
import { PartnerCallout } from "@/components/sections/PartnerCallout";
import { RegionalFocusSection } from "@/components/sections/RegionalFocusSection";
import { Container } from "@/components/ui/Container";
import { ImagePlaceholder } from "@/components/ui/ImagePlaceholder";
import { activityFormats, organizationInfo } from "@/data/siteContent";
import {
  getPublicSiteSettings,
  getVerifiedImpactMetrics,
} from "@/lib/data/publicQueries";

export const metadata: Metadata = {
  title: "About Us",
  description: `Learn about ${organizationInfo.name}, a youth-led AI literacy and digital empowerment initiative for Grade 9–12 students in Mekelle and Tigray.`,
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
        description="A youth-led AI Literacy & Digital Empowerment Initiative in Tigray, Ethiopia—helping high-school students understand AI, learn with digital tools, and build responsible online habits."
      />

      <section className="bg-white py-16 sm:py-20">
        <Container>
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="text-xs font-semibold tracking-wider text-teal-700 uppercase">
                Educational Purpose
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
                An Educational Initiative—Not a Commercial AI Company
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-600">
                {settings.organizationName} exists to give Grade 9–12 high-school students
                clear, accessible guidance on artificial intelligence and everyday
                technology. We explain AI in plain language while encouraging curiosity,
                critical thinking, creativity, and responsible use.
              </p>
              <p className="mt-4 text-base leading-relaxed text-slate-600">
                Our initial focus begins with secondary schools in Mekelle, with plans to
                expand across other parts of Tigray as team capacity and school
                partnerships grow. Core student awareness activities are free.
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
                caption="Replace with genuine photography via Admin CMS"
                aspectClass="aspect-[4/3]"
              />
            </div>
          </div>

          <div className="mt-16 border-t border-slate-200 pt-12">
            <h2 className="text-2xl font-bold text-navy-900">How We Engage Students</h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
              Our educational approach combines in-person school sessions with accessible
              digital follow-up so learning continues beyond a single visit.
            </p>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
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
