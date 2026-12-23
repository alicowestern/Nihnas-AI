import type { Metadata } from "next";
import Link from "next/link";
import { PageBanner } from "@/components/layout/PageBanner";
import { PartnerCallout } from "@/components/sections/PartnerCallout";
import { Container } from "@/components/ui/Container";
import { organizationInfo } from "@/data/siteContent";
import {
  getPublicSiteSettings,
  getPublishedAboutPage,
  getVerifiedImpactMetrics,
} from "@/lib/data/publicQueries";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "About Us",
  description: `${organizationInfo.name} (Nihnas AI) is a youth-led initiative making AI and digital skills accessible to students in Mekelle and across Tigray.`,
  path: "/about",
  keywords: ["About Nihnas AI", "ንሕናስ AI About"],
});

export default async function AboutPage() {
  const [settings, verifiedMetrics, page] = await Promise.all([
    getPublicSiteSettings(),
    getVerifiedImpactMetrics(),
    getPublishedAboutPage(),
  ]);

  return (
    <>
      <PageBanner eyebrow={page?.eyebrow || "Our story"} title={page?.title ?? "A generation ready to shape what’s next."} description={page?.summary ?? "We’re Mekelle University students making AI and digital skills easier to understand, use, and question."} />

      <section className="bg-white py-14 sm:py-20">
        <Container>
          <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.15em] text-teal-700">Why Nihnas AI</p>
              <h2 className="mt-3 text-3xl font-bold leading-tight tracking-tight text-navy-950 sm:text-4xl">Technology moves fast. Every student deserves a way in.</h2>
            </div>
            <div className="max-w-2xl">
              {page?.sections.length ? (
                <div className="space-y-8">
                  {page.sections.map((section, index) => (
                    <div key={index}>
                      <h3 className="text-xl font-bold text-navy-950">{section.heading}</h3>
                      <p className="mt-3 whitespace-pre-line text-base leading-7 text-slate-600">{section.body}</p>
                    </div>
                  ))}
                </div>
              ) : (
              <>
              <p className="text-lg leading-8 text-slate-600">{settings.organizationName} is a youth-led educational initiative. We bring free, practical learning to Grade 9–12 students, starting with public high schools in Mekelle.</p>
              <p className="mt-4 text-base leading-7 text-slate-600">Students explore how AI works, how it can support learning, and how to make safer choices online. Our sessions use relatable examples and leave room for questions.</p>
              </>
              )}
              <Link href="/team" className="brand-link mt-6 inline-flex items-center gap-2 text-sm font-semibold underline">Meet the people behind it <span aria-hidden="true">↗</span></Link>
            </div>
          </div>

          <div className="mt-14 grid gap-4 border-t border-slate-200 pt-10 sm:grid-cols-3">
            {[
              { title: "Practical", text: "Try useful tools through guided activities." },
              { title: "Responsible", text: "Build judgment, privacy, and safe habits." },
              { title: "For everyone", text: "Free student learning, with public schools first." },
            ].map((value, index) => (
              <article key={value.title} className="rounded-2xl bg-[#f7f5ef] p-6">
                <p className="text-xs font-bold tracking-wider text-teal-700">0{index + 1}</p>
                <h3 className="mt-3 text-lg font-bold text-navy-950">{value.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{value.text}</p>
              </article>
            ))}
          </div>

          <div className="mt-12 rounded-[1.5rem] bg-navy-950 px-6 py-8 text-white sm:flex sm:items-center sm:justify-between sm:px-9">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.15em] text-accent-400">Starting local</p>
              <h2 className="mt-2 text-xl font-bold sm:text-2xl">Mekelle first. Tigray next.</h2>
            </div>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-300 sm:mt-0">We’re building school partnerships and learning from each session as the initiative grows.</p>
          </div>

          {verifiedMetrics.length > 0 ? (
            <div className="mt-12 border-t border-slate-200 pt-8">
              <p className="text-xs font-bold uppercase tracking-[0.15em] text-teal-700">Verified progress</p>
              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {verifiedMetrics.map((metric) => (
                  <div key={metric.id} className="rounded-xl border border-slate-200 p-5">
                    <p className="text-sm text-slate-600">{metric.label}</p>
                    <p className="mt-2 text-2xl font-bold text-navy-950">{metric.recordedValue}</p>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </Container>
      </section>
      <PartnerCallout />
    </>
  );
}
