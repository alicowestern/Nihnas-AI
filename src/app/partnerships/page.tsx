import type { Metadata } from "next";
import { PageBanner } from "@/components/layout/PageBanner";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { StateNotice } from "@/components/ui/StateNotice";
import { organizationInfo, partnershipInterests } from "@/data/siteContent";
import { getPublishedPartners } from "@/lib/data/publicQueries";

export const metadata: Metadata = {
  title: "Partnerships",
  description: `Collaborate with ${organizationInfo.name} to bring free AI literacy sessions to high schools in Mekelle and across Tigray.`,
};

export default async function PartnershipsPage() {
  const confirmedPartners = await getPublishedPartners();

  return (
    <>
      <PageBanner
        eyebrow="Collaborate With Us"
        title="Partnerships"
        description="We welcome collaboration with secondary schools, educators, youth spaces, and community supporters who share our commitment to free, responsible student education."
      />

      <section className="bg-white py-16 sm:py-20">
        <Container>
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-teal-700 uppercase">
              Collaboration Interests
            </p>
            <h2 className="mt-2 text-2xl font-bold text-navy-900 sm:text-3xl">
              How Organizations &amp; Schools Can Work With ንሕናስ AI
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-600">
              Starting with a five-school pilot in Mekelle (60–90-minute Grade 9–12
              sessions), we are building transparent, non-commercial partnerships to
              serve students responsibly.
            </p>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {partnershipInterests.map((item) => (
              <article
                key={item.id}
                className="flex flex-col justify-between rounded-lg border border-slate-200 bg-slate-50 p-6"
              >
                <div>
                  <Badge variant="teal">{item.audience}</Badge>
                  <h3 className="mt-3 text-xl font-bold text-navy-900">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                    {item.description}
                  </p>
                  <ul className="mt-4 space-y-2 border-t border-slate-200 pt-4 text-sm text-slate-700">
                    {item.howToCollaborate.map((point) => (
                      <li key={point} className="flex items-start gap-2">
                        <span
                          aria-hidden="true"
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-700"
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6">
                  <Button href="/contact" variant="primary" size="md" className="w-full">
                    Start a Partnership Conversation
                  </Button>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-16 border-t border-slate-200 pt-12">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-bold text-navy-900">
                  Confirmed Partners
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Only verified, administrator-published partner schools and organizations appear here.
                </p>
              </div>
              <Badge variant="neutral">Admin-Verified Directory</Badge>
            </div>

            <div className="mt-6">
              {confirmedPartners.length === 0 ? (
                <StateNotice
                  variant="empty"
                  title="No confirmed partners listed yet"
                  description="We do not display unconfirmed or placeholder partner logos. Partner schools and supporting organizations will appear here once collaborations are confirmed and published."
                  action={
                    <Button href="/contact" variant="outline" size="md">
                      Express Partnership Interest
                    </Button>
                  }
                />
              ) : (
                <div className="grid gap-6 md:grid-cols-3">
                  {confirmedPartners.map((partner) => (
                    <article
                      key={partner.id}
                      className="rounded-lg border border-slate-200 bg-white p-6"
                    >
                      <Badge variant="teal">{partner.partnerType}</Badge>
                      <h3 className="mt-3 text-lg font-bold text-navy-900">
                        {partner.name}
                      </h3>
                      {partner.description ? (
                        <p className="mt-2 text-sm text-slate-600">
                          {partner.description}
                        </p>
                      ) : null}
                      {partner.websiteUrl ? (
                        <a
                          href={partner.websiteUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-3 inline-block text-sm font-medium text-teal-700 hover:underline"
                        >
                          Visit website →
                        </a>
                      ) : null}
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}

