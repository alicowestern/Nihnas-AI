import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { ImagePlaceholder } from "@/components/ui/ImagePlaceholder";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { StateNotice } from "@/components/ui/StateNotice";
import type { PublicProgram } from "@/lib/data/publicQueries";

interface ProgramsPreviewProps {
  programs: PublicProgram[];
}

export function ProgramsPreview({ programs }: ProgramsPreviewProps) {
  return (
    <section className="border-y border-slate-200 bg-slate-50 py-16 sm:py-20">
      <Container>
        <div className="grid items-start gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading
              eyebrow="Programs & Learning Themes"
              title="Three Core Themes Built for Secondary Students"
              description="Our 60–90-minute interactive school sessions, short educational videos, and digital follow-up guides focus on practical AI literacy—offered free to students."
            />

            <div className="mt-8">
              <ImagePlaceholder
                label="Initiative Photo Placeholder — High-school AI literacy workshop in Mekelle"
                caption="Upload genuine session photos in Admin → Gallery / Pages"
                aspectClass="aspect-[4/3]"
              />
            </div>

            <div className="mt-6">
              <Button href="/programs" variant="secondary" size="md">
                Explore All Programs
              </Button>
            </div>
          </div>

          <div className="space-y-5 lg:col-span-7">
            {programs.length === 0 ? (
              <StateNotice
                variant="empty"
                title="No published programs yet"
                description="Published programs and learning themes created in the admin dashboard will appear here."
              />
            ) : (
              programs.map((theme) => (
                <article
                  key={theme.id}
                  className="rounded-lg border border-slate-200 bg-white p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge variant="teal">{theme.themeLabel}</Badge>
                    <span className="text-xs font-medium text-slate-500">
                      {theme.audience}
                    </span>
                  </div>
                  <h3 className="mt-3 text-lg font-semibold text-navy-900">
                    {theme.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {theme.summary}
                  </p>
                  <Link
                    href={`/programs#${theme.slug}`}
                    className="mt-4 inline-flex items-center text-sm font-semibold text-teal-700 hover:text-teal-800"
                  >
                    See learning outcomes →
                  </Link>
                </article>
              ))
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}
