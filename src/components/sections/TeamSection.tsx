import { Badge } from "@/components/ui/Badge";
import { Container } from "@/components/ui/Container";
import { ImagePlaceholder } from "@/components/ui/ImagePlaceholder";
import { StateNotice } from "@/components/ui/StateNotice";
import type { PublicTeamProfile } from "@/lib/data/publicQueries";

interface TeamSectionProps {
  members: PublicTeamProfile[];
  showHeading?: boolean;
}

export function TeamSection({ members, showHeading = true }: TeamSectionProps) {
  const visibleMembers = members.slice(0, 5);

  return (
    <section className="border-t border-slate-200 bg-slate-50 py-16 sm:py-20">
      <Container>
        {showHeading ? (
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-navy-900 sm:text-4xl">
              Our Team
            </h2>
            <div aria-hidden="true" className="mx-auto mt-3 h-0.5 w-10 bg-accent-500" />
            <p className="mt-3.5 text-base leading-relaxed text-slate-600">
              Meet the youth-led founding team guiding ንሕናስ AI in Mekelle and
              expanding across Tigray.
            </p>
          </div>
        ) : null}

        <div className={showHeading ? "mt-12" : ""}>
          {visibleMembers.length === 0 ? (
            <StateNotice
              variant="empty"
              title="Founding team profiles pending publication"
              description="Up to five public founding team profiles will appear here once added and published by an administrator."
            />
          ) : (
            <div className="flex flex-wrap justify-center gap-8">
              {visibleMembers.map((member) => (
                <article
                  key={member.id}
                  className="flex w-full flex-col items-center rounded-lg border border-slate-200 bg-white p-6 text-center sm:w-[calc(50%-1rem)] lg:w-[calc(33.333%-1.4rem)]"
                >
                  <div className="h-32 w-32 overflow-hidden rounded-full ring-2 ring-accent-500/45 ring-offset-2">
                    {member.photoUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={member.photoUrl}
                        alt={`Portrait of ${member.fullName}`}
                        className="h-32 w-32 rounded-full object-cover object-top"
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
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">
                    {member.shortBio}
                  </p>

                  {member.skills.length > 0 ? (
                    <div className="mt-4 flex flex-wrap justify-center gap-1.5">
                      {member.skills.map((skill) => (
                        <Badge key={skill} variant="neutral">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  ) : null}

                  {member.socialLinks.length > 0 ? (
                    <div className="mt-4 flex flex-wrap justify-center gap-3 text-xs font-medium text-teal-700">
                      {member.socialLinks.map((social) => (
                        <a
                          key={`${social.platform}-${social.url}`}
                          href={social.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:underline"
                        >
                          {social.platform}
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
