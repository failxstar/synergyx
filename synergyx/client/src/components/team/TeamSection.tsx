import { UserRound } from 'lucide-react';
import { Reveal } from '@/components/system/Reveal';
import { SITE_CONFIG, type TeamGroup, type TeamMemberProfile } from '@/config/site';
import { cn } from '@/utils/cn';

const GROUPS: { id: TeamGroup; title: string; list: string }[] = [
  { id: 'founders', title: 'Founders', list: 'grid-cols-2 gap-4 sm:gap-8 md:gap-10' },
  { id: 'leads', title: 'Department Leadership', list: 'gap-10 md:grid-cols-2 md:gap-8' },
  {
    id: 'operations',
    title: 'Operations & Execution',
    // Four people: 2 + 2 on tablets, one row of 4 on wide screens, so nobody sits alone on a row.
    list: 'gap-10 md:grid-cols-2 md:gap-8 lg:grid-cols-4',
  },
];

/** Portrait and text arrangement per tier: founders largest, then leads, then operations. */
const LAYOUT: Record<TeamGroup, { item: string; photo: string; name: string; sizes: string }> = {
  founders: {
    item: 'flex flex-col gap-5',
    photo: 'w-full max-w-xs',
    name: 'text-xl sm:text-3xl md:text-4xl',
    sizes: '(min-width: 768px) 320px, 45vw',
  },
  leads: {
    item: 'flex items-start gap-5 sm:gap-6',
    photo: 'w-28 sm:w-52 md:w-32 xl:w-52',
    name: 'text-2xl md:text-xl xl:text-2xl',
    sizes: '(min-width: 640px) 208px, 112px',
  },
  operations: {
    item: 'flex items-start gap-5 md:flex-col',
    photo: 'w-28 md:w-48',
    name: 'text-xl',
    sizes: '(min-width: 768px) 192px, 112px',
  },
};

function Member({ member }: { member: TeamMemberProfile }) {
  const layout = LAYOUT[member.group];
  return (
    <div className={cn('group h-full', layout.item)}>
      <div
        className={cn(
          'aspect-[4/5] shrink-0 overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] transition-colors duration-300 group-hover:border-[var(--color-accent)]',
          layout.photo
        )}
      >
        {member.photoUrl ? (
          <img
            src={member.photoUrl}
            srcSet={`${member.photoUrl.replace('.webp', '-400.webp')} 400w, ${member.photoUrl} 800w`}
            sizes={layout.sizes}
            alt={`${member.name}, ${member.role}`}
            width={800}
            height={1000}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.03]"
          />
        ) : (
          <div
            aria-hidden="true"
            className="grid h-full w-full place-items-center text-[var(--color-fg-subtle)]"
          >
            <UserRound className="h-1/4 w-1/4" strokeWidth={1.25} />
          </div>
        )}
      </div>
      <div className="min-w-0">
        <h4 className={cn('font-display font-semibold text-[var(--color-fg)]', layout.name)}>
          {member.name}
        </h4>
        <p className="mt-1 font-semibold text-[var(--color-accent-text)]">{member.role}</p>
        <ul className="mt-3 max-w-[48ch] space-y-1.5 text-sm leading-relaxed text-[var(--color-fg-muted)]">
          {member.duties.map((duty) => (
            <li key={duty}>{duty}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function TeamSection() {
  return (
    <section id="team" aria-labelledby="team-heading" className="mb-14 scroll-mt-28">
      <h2 id="team-heading" className="type-h2 font-bold text-[var(--color-fg)]">
        Our Team
      </h2>
      <p className="mt-3 max-w-[65ch] text-sm md:text-base text-[var(--color-fg-muted)]">
        The people behind INSYRAA.
      </p>
      {GROUPS.map((group) => (
        <div key={group.id} className="mt-12 border-t border-[var(--color-border-strong)] pt-6">
          <h3 className="mb-8 font-display text-lg font-semibold text-[var(--color-fg)]">
            {group.title}
          </h3>
          <ul className={cn('grid grid-cols-1', group.list)}>
            {SITE_CONFIG.team
              .filter((member) => member.group === group.id)
              .map((member, index) => (
                <li key={member.name}>
                  <Reveal delayMs={index * 90} className="h-full">
                    <Member member={member} />
                  </Reveal>
                </li>
              ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
