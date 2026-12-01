import { Container } from "@/components/ui/Container";

interface PageBannerProps {
  eyebrow?: string;
  title: string;
  description: string;
}

export function PageBanner({ eyebrow, title, description }: PageBannerProps) {
  return (
    <section className="border-b border-navy-800 bg-navy-900 py-14 text-white sm:py-16">
      <Container>
        <div className="max-w-3xl">
          {eyebrow ? (
            <p className="text-xs font-semibold tracking-wider text-teal-200 uppercase">
              {eyebrow}
            </p>
          ) : null}
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            {title}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-200 sm:text-lg">
            {description}
          </p>
        </div>
      </Container>
    </section>
  );
}
