import type { Metadata } from "next";
import Link from "next/link";
import { PageBanner } from "@/components/layout/PageBanner";
import { Container } from "@/components/ui/Container";
import { organizationInfo } from "@/data/siteContent";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Privacy & Student Data",
  description: `How ${organizationInfo.name} (Nihnas AI) handles information submitted for school sessions, events, and inquiries.`,
  path: "/privacy",
});

const sections = [
  {
    title: "Information we collect",
    body: "When someone registers for a session, we collect the student's name, grade, school, contact details, any parent or guardian contact they provide, answers to event questions, and the registration status. Contact form messages include the sender's name, contact details, organization, inquiry type, and message.",
  },
  {
    title: "How we use it",
    body: "We use this information to review registrations, plan session capacity and waitlists, communicate about the event, and respond to inquiries. Registration and contact details are not displayed on the public website.",
  },
  {
    title: "Who can access it",
    body: "Access to registration and inquiry records is limited to authorized Nihnas AI coordinators who need the information to run the program. The website uses Supabase to store and process its database and uploaded files. We do not sell student or inquiry data.",
  },
  {
    title: "Retention and requests",
    body: "We keep records only while they are needed to administer sessions, follow up on safety or operational matters, and maintain appropriate program records. We then delete or anonymize them when they are no longer needed, unless a record must be kept for a legitimate legal or safety reason. To ask us to access, correct, or delete information, contact us using the details below.",
  },
  {
    title: "Students under 18",
    body: "A student under 18 should have a parent or guardian review the registration before it is submitted. Please do not include sensitive personal information in event answers or contact messages.",
  },
];

export default function PrivacyPage() {
  return (
    <>
      <PageBanner
        eyebrow="Privacy & safeguarding"
        title="Student Data Privacy"
        description="What information Nihnas AI collects through event registrations and contact forms, and how the team uses it."
      />
      <section className="bg-white py-12 sm:py-16">
        <Container>
          <div className="mx-auto max-w-3xl">
            <p className="text-sm text-slate-500">Last updated: December 3, 2026</p>
            <div className="mt-6 divide-y divide-slate-200 border-y border-slate-200">
              {sections.map((section) => (
                <article key={section.title} className="py-6">
                  <h2 className="text-lg font-bold text-navy-950">{section.title}</h2>
                  <p className="mt-2 leading-7 text-slate-600">{section.body}</p>
                </article>
              ))}
            </div>
            <div className="mt-8 rounded-xl bg-accent-50 p-5 text-sm text-navy-900">
              <p className="font-semibold">Questions or data requests</p>
              <p className="mt-1">
                Email{" "}
                <a className="brand-link font-semibold underline" href={`mailto:${organizationInfo.email}`}>
                  {organizationInfo.email}
                </a>
                . You can also use our <Link className="brand-link font-semibold underline" href="/contact">contact page</Link>.
              </p>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
