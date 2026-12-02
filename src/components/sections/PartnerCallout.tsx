import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";

export function PartnerCallout() {
  return (
    <section className="border-t border-navy-800 bg-navy-900 py-16 text-white sm:py-20">
      <Container>
        <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-accent-500 uppercase">
              Schools, Educators &amp; Community Partners
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Bring a Free AI Literacy Session to Your School
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-200">
              High-school leaders, teachers, and youth supporters in Mekelle and across
              Tigray can collaborate with ንሕናስ AI to host accessible student workshops.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button href="/contact" variant="primary" size="lg">
              Request a School Visit
            </Button>
            <Button href="/about" variant="outlineLight" size="lg">
              Learn About Us
            </Button>
          </div>
        </div>
      </Container>
    </section>
  );
}
