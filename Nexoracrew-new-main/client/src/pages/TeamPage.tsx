import React from 'react';
import { SITE_CONFIG, type TeamMemberProfile } from '@/config/site';
import { ButtonLink } from '@/components/system/Button';
import { ModuleCard } from '@/components/system/ModuleCard';
import { SectionWrapper } from '@/components/system/SectionWrapper';
import { SEOHead } from '@/components/system/SEOHead';

const getInitials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');

export const TeamPage: React.FC = () => {
  const departments: TeamMemberProfile['department'][] = [
    'Leadership',
    'Development',
    'Design',
    'Content',
    'SEO',
  ];

  return (
    <>
      <SEOHead
        title="Team"
        description="Meet the leadership, engineering, design, content, and SEO leads behind NexoraCrew."
        path="/team"
      />
      <SectionWrapper
        index="CREW // ROSTER"
        eyebrow="The Team"
        title="Multidisciplinary student leads building together."
        subtitle="Verified roster from our studio directory. Individual portraits and extended bios will appear as profiles are finalized."
      >
        {SITE_CONFIG.team.length === 0 ? (
          <ModuleCard code="ROSTER">
            <h2 className="type-h3 font-bold text-offwhite mb-2">Team profiles coming soon</h2>
            <p className="text-sm text-slate-copy mb-5">
              Interested in engineering, designing, or writing with NexoraCrew?
            </p>
            <ButtonLink to="/careers" variant="primary">
              Join the Crew
            </ButtonLink>
          </ModuleCard>
        ) : (
          <div className="space-y-12">
            {departments.map((dept) => {
              const members = SITE_CONFIG.team.filter((m) => m.department === dept);
              if (members.length === 0) return null;

              return (
                <div key={dept}>
                  <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-electric-bright mb-5 border-l-2 border-electric-bright pl-3">
                    {dept} Team
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
                    {members.map((member) => (
                      <ModuleCard key={member.name}>
                        <div className="mb-4 flex items-center gap-4">
                          {member.photoUrl ? (
                            <img
                              src={member.photoUrl}
                              alt={`${member.name}, ${member.role}`}
                              width={56}
                              height={56}
                              className="h-14 w-14 rounded-xl object-cover border border-white/15"
                            />
                          ) : (
                            <div
                              aria-hidden="true"
                              className="h-14 w-14 rounded-xl border border-electric-bright/30 bg-midnight flex items-center justify-center font-display text-lg font-bold text-electric-bright"
                            >
                              {getInitials(member.name)}
                            </div>
                          )}
                          <div>
                            <h3 className="font-bold text-offwhite">{member.name}</h3>
                            <p className="text-xs text-slate-copy mt-0.5">{member.role}</p>
                          </div>
                        </div>
                      </ModuleCard>
                    ))}
                  </div>
                </div>
              );
            })}

            <div className="rounded-2xl border border-white/10 bg-navy-surface p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-bold text-offwhite">Want to build with our crew?</h2>
                <p className="text-sm text-slate-copy">
                  Explore open internship tracks and contributor roles.
                </p>
              </div>
              <ButtonLink to="/careers" variant="primary" size="sm">
                View Open Tracks
              </ButtonLink>
            </div>
          </div>
        )}
      </SectionWrapper>
    </>
  );
};
