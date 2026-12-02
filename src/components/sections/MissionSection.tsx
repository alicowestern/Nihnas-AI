import Link from "next/link";
import { Container } from "@/components/ui/Container";

const learningSteps = [
  { number: "01", title: "Understand AI", detail: "Build clear foundations." },
  { number: "02", title: "Learn with AI", detail: "Use it to think and create." },
  { number: "03", title: "Stay safe online", detail: "Make informed digital choices." },
];

export function MissionSection() {
  return (
    <section className="bg-navy-950 py-12 text-white sm:py-14">
      <Container>
        <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
          <div className="max-w-sm">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-accent-400">What students gain</p>
            <h2 className="mt-3 text-2xl font-bold leading-tight tracking-tight sm:text-3xl">Skills for a changing world.</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {learningSteps.map((step) => (
              <Link key={step.number} href="/programs" className="group rounded-2xl border border-white/10 bg-white/[0.04] p-5 transition-colors hover:border-accent-500/50 hover:bg-white/[0.08]">
                <span className="text-xs font-bold tracking-wider text-teal-300">{step.number}</span>
                <h3 className="mt-4 text-base font-semibold">{step.title}</h3>
                <p className="mt-1 text-sm text-slate-300">{step.detail}</p>
              </Link>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
