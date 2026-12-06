import type { Metadata } from "next";
import { PageBanner } from "@/components/layout/PageBanner";
import { ContactFormClient } from "@/components/sections/ContactFormClient";
import { Container } from "@/components/ui/Container";
import { LinkedInIcon } from "@/components/ui/LinkedInIcon";
import { TelegramIcon } from "@/components/ui/TelegramIcon";
import { organizationInfo } from "@/data/siteContent";
import { getPublicSiteSettings } from "@/lib/data/publicQueries";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Contact",
  description: `Contact ${organizationInfo.name} (Nihnas AI) regarding school sessions, educational resources, or partnerships in Mekelle and Tigray.`,
  path: "/contact",
  keywords: ["Contact Nihnas AI", "ንሕናስ AI contact"],
});

export default async function ContactPage() {
  const settings = await getPublicSiteSettings();

  return (
    <>
      <PageBanner
        eyebrow="Connect & Collaborate"
        title={`Contact ${settings.organizationName}`}
        description="High schools, educators, student clubs, and supporters in Mekelle and across Tigray can reach out regarding free pilot sessions or partnerships."
      />

      <section className="bg-white py-16 sm:py-20">
        <Container>
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <h2 className="text-2xl font-bold text-navy-900">
                Official Contact Details
              </h2>
              <p className="mt-3 text-base leading-relaxed text-slate-600">
                Contact details below are managed through the admin dashboard so
                information stays up to date without code edits.
              </p>

              <dl className="mt-8 space-y-5 border-t border-slate-200 pt-6 text-sm">
                <div>
                  <dt className="font-semibold text-navy-900">Primary Location</dt>
                  <dd className="mt-1 text-slate-600">{settings.location}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-navy-900">Expansion Focus</dt>
                  <dd className="mt-1 text-slate-600">{settings.expansionNote}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-navy-900">Official Email</dt>
                  <dd className="mt-1">
                    <a
                      href={`mailto:${settings.officialEmail}`}
                      className="brand-link font-medium underline"
                    >
                      {settings.officialEmail}
                    </a>
                  </dd>
                </div>
                {settings.officialPhone ? (
                  <div>
                    <dt className="font-semibold text-navy-900">Phone</dt>
                    <dd className="mt-1 text-slate-600">{settings.officialPhone}</dd>
                  </div>
                ) : null}
                {settings.socialLinks.length > 0 ? (
                  <div>
                    <dt className="font-semibold text-navy-900">
                      Digital &amp; Social Channels
                    </dt>
                    <dd className="mt-2 space-y-1.5 text-slate-600">
                      {settings.socialLinks.map((channel) => (
                        <div key={`${channel.label}-${channel.url}`} className="flex flex-col">
                          {channel.url.startsWith("https://t.me/") || channel.url.includes("linkedin.com/") ? (
                            <a
                              href={channel.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="brand-hover-link inline-flex items-center gap-2 font-medium text-navy-900"
                            >
                              {channel.url.includes("linkedin.com/") ? (
                                <LinkedInIcon className="h-5 w-5 shrink-0" />
                              ) : (
                                <TelegramIcon className="h-5 w-5 shrink-0" />
                              )}
                              {channel.label}
                            </a>
                          ) : (
                            <>
                              <span className="font-medium text-navy-900">
                                {channel.label}
                              </span>
                              {channel.url ? (
                                <a
                                  href={channel.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="brand-hover-link text-xs"
                                >
                                  {channel.url}
                                </a>
                              ) : (
                                <span className="text-xs text-slate-500">
                                  Link pending publication
                                </span>
                              )}
                            </>
                          )}
                        </div>
                      ))}
                    </dd>
                  </div>
                ) : null}
              </dl>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-6 sm:p-8">
                <ContactFormClient />
              </div>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
