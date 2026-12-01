import { Badge } from "@/components/ui/Badge";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { StateNotice } from "@/components/ui/StateNotice";
import { pilotPlanSummary } from "@/data/siteContent";
import type { PublicVerifiedMetric } from "@/lib/data/publicQueries";

interface RegionalFocusSectionProps {
  pilotItems?: { label: string; value: string; detail: string }[];
  verifiedMetrics: PublicVerifiedMetric[];
}

export function RegionalFocusSection({
  pilotItems = [...pilotPlanSummary.items],
  verifiedMetrics,
}: RegionalFocusSectionProps) {
  return (
    <section className="border-t border-slate-200 bg-white py-16 sm:py-20">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading
            eyebrow={pilotPlanSummary.eyebrow}
            title={pilotPlanSummary.heading}
            description={pilotPlanSummary.description}
          />
          <Badge variant="amber">Proposal Target · Distinct from Recorded Results</Badge>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {pilotItems.map((item) => (
            <div
              key={item.label}
              className="rounded-lg border border-slate-200 bg-slate-50 p-6"
            >
              <p className="text-xs font-semibold tracking-wider text-teal-700 uppercase">
                {item.label}
              </p>
              <p className="mt-2 text-xl font-bold text-navy-900">{item.value}</p>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {item.detail}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-10 border-t border-slate-200 pt-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-lg font-semibold text-navy-900">
              Admin-Verified Impact Statistics
            </h3>
            <Badge variant="teal">Verified Recorded Data</Badge>
          </div>
          <div className="mt-4">
            {verifiedMetrics.length === 0 ? (
              <StateNotice
                variant="empty"
                title="No verified impact statistics published yet"
                description="Impact statistics appear here only after school sessions are recorded and verified by an administrator. Targets above are never presented as completed results."
              />
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {verifiedMetrics.map((metric) => (
                  <div
                    key={metric.id}
                    className="rounded-lg border border-teal-700/20 bg-teal-50 p-6"
                  >
                    <p className="text-xs font-semibold tracking-wider text-teal-800 uppercase">
                      {metric.label}
                    </p>
                    <p className="mt-2 text-2xl font-bold text-navy-900">
                      {metric.recordedValue}
                    </p>
                    {metric.targetValue ? (
                      <p className="mt-1 text-xs text-slate-600">
                        Target: {metric.targetValue}
                      </p>
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}
