import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";

export function PartnerCallout() {
  return (
    <section className="bg-navy-900 py-14 text-white sm:py-16">
      <Container>
        <div className="flex flex-col items-start justify-between gap-7 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-accent-400">Schools · Educators · Community</p>
            <h2 className="mt-3 text-2xl font-bold leading-tight tracking-tight sm:text-3xl">Bring a session to your school.</h2>
            <p className="mt-3 text-base text-slate-300">Let’s make practical AI learning accessible to more students.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button href="/partnerships" variant="primary" size="lg">Partner With Us</Button>
            <Button href="/contact" variant="outlineLight" size="lg">Contact Us</Button>
          </div>
        </div>
      </Container>
    </section>
  );
}
