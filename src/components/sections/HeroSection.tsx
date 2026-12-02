import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { heroContent } from "@/data/siteContent";
import type { PublicSiteSettings } from "@/lib/data/publicQueries";

interface HeroSectionProps {
  settings: PublicSiteSettings;
}

export function HeroSection({ settings }: HeroSectionProps) {
  return (
    <section className="relative overflow-hidden bg-navy-950 text-white">
      {settings.heroImageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={settings.heroImageUrl}
          alt={`${settings.organizationName} students and AI literacy session`}
          className="absolute inset-0 h-full w-full object-cover"
        />
      ) : null}

      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-br from-navy-950/90 via-teal-800/85 to-navy-900/90"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-teal-800/70 mix-blend-multiply"
      />

      <Container className="relative z-10 py-20 sm:py-24 lg:py-28">
        <div className="max-w-3xl">
          <p className="inline-flex items-center rounded-full border border-accent-500/45 bg-navy-950/45 px-3.5 py-1 text-xs font-medium tracking-wide text-accent-400">
            {settings.heroEyebrow}
          </p>

          <h1 className="mt-5 text-3xl font-bold leading-tight tracking-tight text-white sm:text-5xl">
            {settings.heroHeadline}
          </h1>

          <p className="mt-4 text-base font-semibold tracking-wide text-accent-500 sm:text-lg">
            “{settings.tagline}”
          </p>

          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-100 sm:text-lg">
            {settings.heroSupportingText}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button href={heroContent.primaryCta.href} variant="primary" size="lg">
              {heroContent.primaryCta.label}
            </Button>
            <Button href={heroContent.secondaryCta.href} variant="outlineLight" size="lg">
              {heroContent.secondaryCta.label}
            </Button>
            <Button href={heroContent.tertiaryCta.href} variant="outlineLight" size="lg">
              {heroContent.tertiaryCta.label}
            </Button>
          </div>

          <p className="mt-6 text-xs text-teal-100/90">
            {settings.educationalNotice}
          </p>
        </div>

        {!settings.heroImageUrl ? (
          <div className="mt-10 inline-flex items-center gap-2 rounded-md border border-dashed border-white/30 bg-navy-950/50 px-3 py-1.5 text-xs text-slate-200">
            <span className="font-semibold text-teal-200">Hero Photo Slot:</span>
            <span>{heroContent.imagePlaceholderLabel}</span>
          </div>
        ) : null}
      </Container>
    </section>
  );
}
