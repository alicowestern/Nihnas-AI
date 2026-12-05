import { Container } from "@/components/ui/Container";
import { ImagePlaceholder } from "@/components/ui/ImagePlaceholder";
import { StateNotice } from "@/components/ui/StateNotice";
import type { PublicTeamProfile } from "@/lib/data/publicQueries";

interface TeamSectionProps {
  members: PublicTeamProfile[];
  showHeading?: boolean;
  portraitSize?: "default" | "large";
}

function SocialPlatformIcon({ platform }: { platform: string }) {
  if (platform.toLowerCase() === "linkedin") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="currentColor"
        className="h-4 w-4 text-[#0A66C2]"
      >
        <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
      </svg>
    );
  }

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      className="h-4 w-4"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25"
      />
    </svg>
  );
}

export function TeamSection({
  members,
  showHeading = true,
  portraitSize = "default",
}: TeamSectionProps) {
  const visibleMembers = members.slice(0, 5);
  const avatarDimensions =
    portraitSize === "large" ? "h-48 w-48 sm:h-52 sm:w-52" : "h-40 w-40";

  return (
    <section className="border-t border-slate-200 bg-slate-50 py-16 sm:py-20">
      <Container>
        {showHeading ? (
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-navy-900 sm:text-4xl">
              Our Team
            </h2>
            <div aria-hidden="true" className="mx-auto mt-3 h-0.5 w-10 bg-accent-500" />
            <p className="mt-3 text-base text-slate-600">
              Youth-led founding team guiding ንሕናስ AI in Mekelle and across Tigray.
            </p>
          </div>
        ) : null}

        <div className={showHeading ? "mt-12" : ""}>
          {visibleMembers.length === 0 ? (
            <StateNotice
              variant="empty"
              title="Founding team profiles pending publication"
              description="Founding team profiles appear here once published by an administrator."
            />
          ) : (
            <div className="flex flex-wrap justify-center gap-8">
              {visibleMembers.map((member) => (
                <article
                  key={member.id}
                  className="flex w-full flex-col items-center justify-between rounded-lg border border-slate-200 bg-white p-6 text-center sm:w-[calc(50%-1rem)] lg:w-[calc(33.333%-1.4rem)]"
                >
                  <div className="flex flex-col items-center">
                    <div
                      className={`${avatarDimensions} overflow-hidden rounded-full ring-2 ring-accent-500/45 ring-offset-2`}
                    >
                      {member.photoUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={member.photoUrl}
                          alt={`Portrait of ${member.fullName}`}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full rounded-full object-cover object-top"
                        />
                      ) : (
                        <ImagePlaceholder
                          label={`Portrait of ${member.fullName}`}
                          aspectClass="aspect-square"
                          shape="circle"
                        />
                      )}
                    </div>

                    <h3 className="mt-5 text-lg font-semibold text-navy-900">
                      {member.fullName}
                    </h3>
                    <p className="mt-1 text-sm font-medium text-teal-700">
                      {member.roleTitle}
                    </p>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                      {member.shortBio}
                    </p>
                  </div>

                  {member.socialLinks.length > 0 ? (
                    <div className="mt-auto flex flex-wrap justify-center gap-3 pt-5">
                      {member.socialLinks.map((social) => (
                        <a
                          key={`${social.platform}-${social.url}`}
                          href={social.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${member.fullName} on ${social.platform}`}
                          className="brand-hover-link inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-navy-900 transition-colors hover:border-accent-600/30 hover:bg-accent-50"
                        >
                          <SocialPlatformIcon platform={social.platform} />
                          <span>{social.platform}</span>
                        </a>
                      ))}
                    </div>
                  ) : null}
                </article>
              ))}
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}
