import Link from "next/link";
import { organizationInfo } from "@/data/siteContent";

interface BrandLogoMarkProps {
  logoUrl?: string | null;
  alt: string;
  sizeClass?: string;
}

/**
 * Crops/frames the circular emblem in `/logo.png` cleanly edge-to-edge inside
 * its circular slot without a double ring or white outer margin.
 */
export function BrandLogoMark({
  logoUrl,
  alt,
  sizeClass = "h-12 w-12",
}: BrandLogoMarkProps) {
  const resolvedLogoSrc = logoUrl || "/logo.png";
  const isDefaultPublicLogo = resolvedLogoSrc === "/logo.png";

  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full ${sizeClass}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={resolvedLogoSrc}
        alt={alt}
        className={
          isDefaultPublicLogo
            ? "h-full w-full object-cover [transform:scale(1.23)_translate(-3.4%,-1%)]"
            : "h-full w-full object-cover"
        }
      />
    </span>
  );
}

interface LogoPlaceholderProps {
  variant?: "light" | "dark";
  showSubtitle?: boolean;
  logoUrl?: string | null;
  orgName?: string;
  subtitle?: string;
}

/**
 * Displays the official ንሕናስ AI logo (`/logo.png` by default, or an
 * administrator-uploaded override URL when provided).
 */
export function LogoPlaceholder({
  variant = "light",
  showSubtitle = false,
  logoUrl,
  orgName = organizationInfo.name,
  subtitle = organizationInfo.subtitle,
}: LogoPlaceholderProps) {
  const isDarkSurface = variant === "dark";

  return (
    <Link
      href="/"
      className="group inline-flex items-center gap-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-700"
      aria-label={`${orgName} — Home`}
    >
      <BrandLogoMark
        logoUrl={logoUrl}
        alt={`${orgName} official logo`}
        sizeClass={isDarkSurface ? "h-14 w-14" : "h-12 w-12"}
      />
      <span className="flex flex-col">
        <span
          className={`text-lg font-bold leading-tight tracking-tight ${
            isDarkSurface ? "text-white" : "text-navy-900"
          }`}
        >
          {orgName}
        </span>
        {showSubtitle ? (
          <span
            className={`text-xs ${
              isDarkSurface ? "text-slate-300" : "text-slate-600"
            }`}
          >
            {subtitle}
          </span>
        ) : (
          <span
            className={`text-[11px] font-medium ${
              isDarkSurface ? "text-teal-200/90" : "text-teal-700"
            }`}
          >
            AI Literacy Initiative
          </span>
        )}
      </span>
    </Link>
  );
}
