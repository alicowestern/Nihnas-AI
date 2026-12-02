import { Container } from "@/components/ui/Container";

interface PageBannerProps {
  eyebrow?: string;
  title: string;
  description: string;
}

export function PageBanner({ eyebrow, title, description }: PageBannerProps) {
  return (
    <section className="relative overflow-hidden border-b border-accent-500/40 bg-navy-950 py-12 text-white sm:py-16">
      <Container>
        <div className="relative z-10 max-w-3xl">
          {eyebrow ? (
            <p className="text-xs font-bold tracking-[0.16em] text-accent-400 uppercase">
              {eyebrow}
            </p>
          ) : null}
          <h1 className="mt-3 text-3xl font-bold leading-tight tracking-[-0.03em] text-white sm:text-5xl">
            {title}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
            {description}
          </p>
        </div>
        <div aria-hidden="true" className="absolute -right-20 -top-32 h-80 w-80 rounded-full border border-teal-300/10" />
      </Container>
    </section>
  );
}
