import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import type { PublicSiteSettings } from "@/lib/data/publicQueries";

interface HeroSectionProps {
  settings: PublicSiteSettings;
}

export function HeroSection({ settings }: HeroSectionProps) {
  return (
    <section className="home-hero relative overflow-hidden bg-[#f7f5ef]">
      <Container className="relative grid min-h-[460px] items-center gap-12 py-14 sm:py-20 lg:grid-cols-[1fr_0.9fr] lg:gap-16 lg:py-24">
        <div className="relative z-10 max-w-2xl">
          <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-teal-800">
            <span className="h-2 w-2 rounded-full bg-accent-500" />
            {settings.heroEyebrow}
          </p>
          <h1 className="mt-6 max-w-xl text-4xl font-bold leading-[1.08] tracking-[-0.04em] text-navy-950 sm:text-6xl">
            {settings.heroHeadline}
          </h1>
          <p className="mt-5 max-w-lg text-base leading-7 text-slate-600 sm:text-lg">
            {settings.heroSupportingText}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button href="/programs" variant="primary" size="lg">Explore programs <span aria-hidden="true">↗</span></Button>
            <Button href="/partnerships" variant="outline" size="lg">Host at your school</Button>
          </div>
          <p className="mt-5 text-xs font-medium text-slate-500">Youth-led · Free for students · Rooted in Mekelle</p>
        </div>

        <div className="relative mx-auto w-full max-w-[520px] lg:mr-0">
          <div className="absolute -right-3 -top-3 h-28 w-28 rounded-full bg-accent-500/30 blur-2xl sm:-right-8 sm:-top-8" aria-hidden="true" />
          <div className="relative rounded-[2rem] bg-navy-900 p-8 text-white shadow-[0_28px_80px_-35px_rgba(15,26,36,0.55)] sm:p-10">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent-400">Our approach</p>
            <p className="mt-3 text-2xl font-semibold leading-snug sm:text-3xl">Understand it. Use it. Stay safe.</p>
            <p className="mt-4 max-w-sm text-sm leading-6 text-slate-200">Practical AI literacy helps students use new tools with confidence and care.</p>
            <a href="/programs" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-white underline decoration-accent-500 underline-offset-4 hover:text-accent-400">
              See what students learn <span aria-hidden="true">↗</span>
            </a>
          </div>
          <div className="absolute -bottom-5 -left-4 hidden rounded-2xl border border-white bg-white px-5 py-4 shadow-lg sm:block">
            <p className="text-xs font-medium text-slate-500">Learning together</p>
            <p className="mt-1 font-bold text-navy-900">Mekelle → Tigray</p>
          </div>
        </div>
      </Container>
      <div className="absolute -bottom-28 -left-28 h-64 w-64 rounded-full border border-teal-700/10" aria-hidden="true" />
    </section>
  );
}
