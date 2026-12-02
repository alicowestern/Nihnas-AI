import type { Metadata } from "next";
import { PageBanner } from "@/components/layout/PageBanner";
import { PartnerCallout } from "@/components/sections/PartnerCallout";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { ImagePlaceholder } from "@/components/ui/ImagePlaceholder";
import { StateNotice } from "@/components/ui/StateNotice";
import { activityFormats, organizationInfo } from "@/data/siteContent";
import { getPublishedPrograms } from "@/lib/data/publicQueries";

export const metadata: Metadata = {
  title: "Programs",
  description: `Explore the learning themes and free 60–90-minute high-school AI literacy programs by ${organizationInfo.name}.`,
};

export default async function ProgramsPage() {
  const programs = await getPublishedPrograms();

  return (
    <>
      <PageBanner
        eyebrow="Free Educational Curriculum"
        title="Programs & Three Core Learning Modules"
        description="Built for Grade 9–12 students starting in five Mekelle high schools (60–90-minute sessions, 300–500 estimated pilot students), supported by short educational videos and our student Telegram group."
      />

      <section className="bg-white py-16 sm:py-20">
        <Container>
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-teal-700 uppercase">
              Curriculum Focus
            </p>
            <h2 className="mt-2 text-2xl font-bold text-navy-900 sm:text-3xl">
              Three Interactive Learning Modules
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Every session explains AI in accessible language and encourages curiosity,
              critical thinking, creativity, and responsible technology use.
            </p>
          </div>

          <div className="mt-10 space-y-10">
            {programs.length === 0 ? (
              <StateNotice
                variant="empty"
                title="No published programs yet"
                description="Published programs managed through the admin dashboard will appear here."
              />
            ) : (
              programs.map((theme) => (
                <article
                  key={theme.id}
                  id={theme.slug}
                  className="grid gap-8 rounded-lg border border-slate-200 bg-white p-6 sm:p-8 lg:grid-cols-12"
                >
                  <div className="lg:col-span-7">
                    <div className="flex flex-wrap items-center gap-3">
                      <Badge variant="teal">{theme.themeLabel}</Badge>
                      <Badge variant="neutral">Free for students</Badge>
                      <span className="text-xs text-slate-500">{theme.audience}</span>
                    </div>

                    <h3 className="mt-3 text-2xl font-bold text-navy-900">
                      {theme.title}
                    </h3>
                    <p className="mt-3 text-base leading-relaxed text-slate-600">
                      {theme.summary}
                    </p>

                    {theme.outcomes.length > 0 ? (
                      <>
                        <h4 className="mt-6 text-sm font-semibold text-navy-900">
                          Key Learning Outcomes
                        </h4>
                        <ul className="mt-2.5 space-y-2 text-sm text-slate-700">
                          {theme.outcomes.map((outcome) => (
                            <li key={outcome} className="flex items-start gap-2.5">
                              <span
                                aria-hidden="true"
                                className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-700"
                              />
                              <span>{outcome}</span>
                            </li>
                          ))}
                        </ul>
                      </>
                    ) : null}
                  </div>

                  <div className="flex flex-col justify-between gap-4 lg:col-span-5">
                    {theme.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={theme.imageUrl}
                        alt={theme.title}
                        className="aspect-[16/10] w-full rounded-lg object-cover"
                      />
                    ) : (
                      <ImagePlaceholder
                        label={`Program Photo Placeholder — ${theme.title}`}
                        caption="Upload program image in Admin → Programs"
                        aspectClass="aspect-[16/10]"
                      />
                    )}
                    <div className="flex flex-wrap justify-start gap-3 lg:justify-end">
                      <Button href="/resources" variant="outline" size="md">
                        Related Resources
                      </Button>
                      <Button href="/partnerships" variant="secondary" size="md">
                        Host at Your School
                      </Button>
                    </div>
                  </div>
                </article>
              ))
            )}
          </div>

          <div className="mt-16 border-t border-slate-200 pt-12">
            <h2 className="text-2xl font-bold text-navy-900">Delivery Activities</h2>
            <div className="mt-6 grid gap-6 md:grid-cols-3">
              {activityFormats.map((activity) => (
                <div
                  key={activity.id}
                  className="rounded-lg border border-slate-200 bg-slate-50 p-6"
                >
                  <p className="text-xs font-semibold text-teal-700 uppercase">
                    {activity.cadence}
                  </p>
                  <h3 className="mt-2 text-lg font-semibold text-navy-900">
                    {activity.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {activity.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </Container>
      </section>

      <PartnerCallout />
    </>
  );
}
