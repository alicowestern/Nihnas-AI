import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { LinkedInIcon } from "@/components/ui/LinkedInIcon";
import { TelegramIcon } from "@/components/ui/TelegramIcon";
import { footerLinks, officialSocialLinks, organizationInfo } from "@/data/siteContent";
import type { PublicSiteSettings } from "@/lib/data/publicQueries";
import { LogoPlaceholder } from "./LogoPlaceholder";

interface FooterProps {
  settings?: PublicSiteSettings;
}

export function Footer({ settings }: FooterProps) {
  const orgName = settings?.organizationName ?? organizationInfo.name;
  const tagline = settings?.tagline ?? organizationInfo.tagline;
  const educationalNotice =
    settings?.educationalNotice ?? organizationInfo.educationalNotice;
  const location = settings?.location ?? organizationInfo.location;
  const email = settings?.officialEmail ?? organizationInfo.email;

  return (
    <footer className="border-t-2 border-accent-500/70 bg-navy-900 text-slate-200">
      <Container className="py-12 sm:py-16">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <LogoPlaceholder
              variant="dark"
              showSubtitle
              logoUrl={settings?.logoUrl}
              orgName={orgName}
              subtitle={settings?.subtitle}
            />
            <p className="mt-4 max-w-md text-sm font-medium text-teal-100">
              “{tagline}”
            </p>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-300">
              {educationalNotice}
            </p>
            <p className="mt-4 text-xs font-medium text-teal-200">{location}</p>
            <p className="mt-1 text-xs text-slate-400">
              Email:{" "}
              <a
                href={`mailto:${email}`}
                className="brand-link-inverse underline"
              >
                {email}
              </a>
            </p>
            <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs">
              {officialSocialLinks.map((channel) => (
                <a
                  key={channel.url}
                  href={channel.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="brand-link-inverse inline-flex items-center gap-2 underline"
                >
                  {channel.url.includes("linkedin.com/") ? (
                    <LinkedInIcon className="h-4 w-4 shrink-0" />
                  ) : (
                    <TelegramIcon className="h-4 w-4 shrink-0" />
                  )}
                  {channel.label}
                </a>
              ))}
            </div>
          </div>

          <div className="md:col-span-3 md:col-start-7">
            <h2 className="text-xs font-semibold tracking-wider text-white uppercase">
              Initiative
            </h2>
            <ul className="mt-4 space-y-2 text-sm">
              {footerLinks.explore.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="brand-hover-link-inverse text-slate-300"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <h2 className="text-xs font-semibold tracking-wider text-white uppercase">
              Activities &amp; Tools
            </h2>
            <ul className="mt-4 space-y-2 text-sm">
              {footerLinks.activities.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    prefetch={link.href.startsWith("/admin") ? false : undefined}
                    className="brand-hover-link-inverse text-slate-300"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {organizationInfo.copyrightYear} {orgName}. Youth-led educational
            initiative in Tigray, Ethiopia.
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <Link href="/privacy" className="brand-hover-link-inverse underline underline-offset-4">
              Privacy &amp; Student Data
            </Link>
            <p>Not a commercial AI company. Core student awareness activities are free.</p>
          </div>
        </div>
      </Container>
    </footer>
  );
}
