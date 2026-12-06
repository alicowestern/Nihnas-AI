import type { Metadata } from "next";
import { PageBanner } from "@/components/layout/PageBanner";
import { PartnerCallout } from "@/components/sections/PartnerCallout";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { ImagePlaceholder } from "@/components/ui/ImagePlaceholder";
import { StateNotice } from "@/components/ui/StateNotice";
import { organizationInfo } from "@/data/siteContent";
import { getPublishedPrograms } from "@/lib/data/publicQueries";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Programs",
  description: `Explore free AI and digital skills learning programs by ${organizationInfo.name} (Nihnas AI) for Grade 9–12 students.`,
  path: "/programs",
  keywords: ["Nihnas AI programs", "free AI workshops Tigray"],
});

export default async function ProgramsPage() {
  const programs = await getPublishedPrograms();

  return (
    <>
      <PageBanner eyebrow="Free student learning" title="Learn AI. Use it thoughtfully." description="Interactive modules for high-school students in Mekelle and across Tigray." />
      <section className="bg-white py-12 sm:py-16">
        <Container>
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.15em] text-teal-700">The curriculum</p>
              <h2 className="mt-2 text-2xl font-bold text-navy-950 sm:text-3xl">A practical place to start.</h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-slate-600">Build understanding, study skills, and safer online habits through clear examples and guided activities.</p>
          </div>

          <div className="space-y-5">
            {programs.length === 0 ? (
              <StateNotice variant="empty" title="Programs are coming soon" description="Check back for upcoming student learning opportunities." />
            ) : programs.map((theme, index) => (
              <article key={theme.id} id={theme.slug} className="grid overflow-hidden rounded-[1.5rem] border border-slate-200 bg-white lg:grid-cols-12">
                <div className="flex flex-col justify-center p-6 sm:p-8 lg:col-span-7">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="teal">Module 0{index + 1}</Badge>
                    <Badge variant="neutral">Free for students</Badge>
                  </div>
                  <h3 className="mt-4 text-2xl font-bold leading-tight text-navy-950">{theme.title}</h3>
                  <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600">{theme.summary}</p>
                  {theme.outcomes.length > 0 ? (
                    <div className="mt-5">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-teal-800">You’ll explore</h4>
                      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                        {theme.outcomes.slice(0, 2).map((outcome) => (
                          <li key={outcome} className="flex items-start gap-2 text-sm text-slate-700">
                            <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent-600" />
                            <span>{outcome}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                  <div className="mt-6 flex flex-wrap gap-3">
                    <Button href="/resources" variant="outline" size="md">Learning resources</Button>
                    <Button href="/partnerships" variant="secondary" size="md">Host at your school</Button>
                  </div>
                </div>
                <div className="flex min-h-56 items-center bg-navy-950 lg:col-span-5">
                  {theme.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={theme.imageUrl} alt={`${theme.themeLabel}: ${theme.title}`} className="max-h-[540px] min-h-56 w-full object-contain" />
                  ) : <ImagePlaceholder label={`Program image: ${theme.title}`} aspectClass="aspect-video h-full" />}
                </div>
              </article>
            ))}
          </div>
          <p className="mt-6 text-center text-sm text-slate-500">Delivered through school sessions, short videos, and student community follow-up.</p>
        </Container>
      </section>
      <PartnerCallout />
    </>
  );
}
