import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { StateNotice } from "@/components/ui/StateNotice";
import type { PublicProgram } from "@/lib/data/publicQueries";

interface ProgramsPreviewProps {
  programs: PublicProgram[];
}

export function ProgramsPreview({ programs }: ProgramsPreviewProps) {
  return (
    <section className="bg-[#f7f5ef] py-16 sm:py-20">
      <Container>
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <SectionHeading eyebrow="The learning journey" title="Curiosity into confidence." description="Three practical modules help students understand AI, learn with it, and navigate the digital world safely." />
          <Button href="/programs" variant="outline" size="md">Explore all programs <span aria-hidden="true">↗</span></Button>
        </div>

        {programs.length === 0 ? (
          <div className="mt-10"><StateNotice variant="empty" title="Programs are coming soon" description="Check back for upcoming student learning opportunities." /></div>
        ) : (
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {programs.slice(0, 3).map((theme, index) => (
              <article key={theme.id} className="group overflow-hidden rounded-[1.4rem] border border-slate-200/80 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl">
                <div className="relative overflow-hidden bg-slate-100">
                  {theme.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={theme.imageUrl} alt={`${theme.themeLabel}: ${theme.title}`} loading="lazy" decoding="async" className="aspect-[1.5/1] w-full bg-navy-950 object-contain" />
                  ) : <div className="aspect-[1.5/1] bg-gradient-to-br from-teal-100 via-[#f7f5ef] to-[#fdf8ec]" aria-hidden="true" />}
                  <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-navy-900">0{index + 1} <span className="text-slate-400">/</span> 03</span>
                </div>
                <div className="p-5 sm:p-6">
                  <p className="text-xs font-bold uppercase tracking-[0.13em] text-teal-700">{theme.themeLabel}</p>
                  <h3 className="mt-2 text-lg font-bold leading-snug text-navy-950">{theme.title}</h3>
                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600">{theme.summary}</p>
                  <Link href={`/programs#${theme.slug}`} className="brand-link mt-5 inline-flex items-center gap-2 text-sm font-semibold underline decoration-transparent transition group-hover:decoration-current">Explore module <span aria-hidden="true">↗</span></Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </Container>
    </section>
  );
}
