import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { activityFormats, organizationInfo } from "@/data/siteContent";

export function MissionSection() {
  return (
    <section className="bg-white py-16 sm:py-20">
      <Container>
        <SectionHeading
          eyebrow="About the Initiative"
          title="Practical AI Literacy & Digital Empowerment for Grade 9–12 Students"
          description={`${organizationInfo.name} is an educational initiative—not a commercial AI company. Starting in Mekelle and growing across Tigray, we make AI understandable in accessible language while encouraging curiosity, critical thinking, creativity, and responsible use.`}
        />

        <div className="mt-12 grid gap-8 border-t border-slate-200 pt-10 md:grid-cols-3">
          {activityFormats.map((activity, index) => (
            <div key={activity.id} className="flex flex-col">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold tracking-wider text-teal-700 uppercase">
                  Activity 0{index + 1}
                </span>
                <span className="text-xs text-slate-500">{activity.cadence}</span>
              </div>
              <h3 className="mt-2 text-lg font-semibold text-navy-900">
                {activity.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                {activity.description}
              </p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
