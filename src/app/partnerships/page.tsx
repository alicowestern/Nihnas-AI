import type { Metadata } from "next";
import { PageBanner } from "@/components/layout/PageBanner";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { StateNotice } from "@/components/ui/StateNotice";
import { organizationInfo, partnershipInterests } from "@/data/siteContent";
import { getPublishedPartners } from "@/lib/data/publicQueries";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Partnerships",
  description: `Work with ${organizationInfo.name} (Nihnas AI) to make practical AI learning accessible to students in Mekelle and across Tigray.`,
  path: "/partnerships",
  keywords: ["Partner with Nihnas AI", "school AI partnership Tigray"],
});

export default async function PartnershipsPage() {
  const confirmedPartners = await getPublishedPartners();

  return (
    <>
      <PageBanner eyebrow="Work with us" title="Make AI learning accessible." description="Bring practical, free learning to students in Mekelle and across Tigray." />
      <section className="bg-white py-12 sm:py-16">
        <Container>
          <div className="grid gap-5 md:grid-cols-3">
            {partnershipInterests.map((item, index) => (
              <article key={item.id} className="flex flex-col rounded-[1.4rem] border border-slate-200 bg-[#f7f5ef] p-6 sm:p-7">
                <p className="text-xs font-bold tracking-wider text-teal-700">0{index + 1}</p>
                <Badge variant="teal">{item.audience}</Badge>
                <h2 className="mt-4 text-xl font-bold leading-snug text-navy-950">{item.title}</h2>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-600">{item.description}</p>
                <Button href="/contact" variant="outline" size="md" className="mt-6 w-full">Get in touch <span aria-hidden="true">↗</span></Button>
              </article>
            ))}
          </div>

          <div className="mt-14 border-t border-slate-200 pt-10">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.15em] text-teal-700">Our community</p>
                <h2 className="mt-2 text-2xl font-bold text-navy-950">Confirmed partners</h2>
              </div>
              {confirmedPartners.length > 0 ? <Badge variant="neutral">Verified</Badge> : null}
            </div>
            <div className="mt-6">
              {confirmedPartners.length === 0 ? (
                <StateNotice variant="empty" title="Partner profiles coming soon" description="Confirmed schools and organizations will be listed here." action={<Button href="/contact" variant="outline" size="md">Start a conversation</Button>} />
              ) : (
                <div className="grid gap-4 md:grid-cols-3">
                  {confirmedPartners.map((partner) => (
                    <article key={partner.id} className="rounded-2xl border border-slate-200 p-5">
                      {partner.logoUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={partner.logoUrl} alt={`${partner.name} logo`} loading="lazy" decoding="async" className="mb-4 h-16 max-w-full object-contain object-left" />
                      ) : null}
                      <Badge variant="teal">{partner.partnerType}</Badge>
                      <h3 className="mt-3 font-bold text-navy-950">{partner.name}</h3>
                      {partner.description ? <p className="mt-2 text-sm text-slate-600">{partner.description}</p> : null}
                      {partner.websiteUrl ? <a href={partner.websiteUrl} target="_blank" rel="noopener noreferrer" className="brand-link mt-3 inline-flex text-sm font-semibold underline">Visit website ↗</a> : null}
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
