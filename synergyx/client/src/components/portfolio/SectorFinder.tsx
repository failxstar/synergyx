import React, { useState } from 'react';
import { Link } from 'react-router';
import { ArrowUpRight } from 'lucide-react';
import { PORTFOLIO, workImage } from '@/config/portfolio';
import { Button } from '@/components/system/Button';
import { useShowAll } from '@/utils/useShowAll';
import { ProjectStage } from './ProjectStage';

/** "Have you built something like my business?" answered by picking a trade. */
export const SectorFinder: React.FC = () => {
  const [activeSlug, setActiveSlug] = useState(PORTFOLIO[0]!.slug);
  const phoneList = useShowAll();
  const active = PORTFOLIO.find((p) => p.slug === activeSlug) ?? PORTFOLIO[0]!;

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
      <ul className="lg:col-span-5">
        {PORTFOLIO.map((project, index) => {
          const selected = project.slug === active.slug;
          return (
            <li key={project.slug} className={phoneList.itemClass(index)}>
              <Link
                to={`/work/${project.slug}`}
                onMouseEnter={() => setActiveSlug(project.slug)}
                onFocus={() => setActiveSlug(project.slug)}
                data-active={selected}
                className="sx-finder-row group"
              >
                <img
                  src={workImage(project.slug, '-640')}
                  width={88}
                  height={55}
                  loading="lazy"
                  alt=""
                  aria-hidden="true"
                  className="h-12 w-[72px] shrink-0 rounded-lg object-cover"
                />
                <div className="min-w-0 flex-1">
                  <h3 className="font-display text-lg font-bold leading-tight tracking-tight text-[var(--color-fg)] lg:text-xl">
                    {project.sector}
                  </h3>
                  <p className="sx-finder-name mt-1 flex flex-wrap items-center gap-x-2">
                    {project.name}
                    {project.demo && (
                      <span className="rounded-full border border-current px-2 text-[0.6875rem]">
                        Demo build
                      </span>
                    )}
                  </p>
                </div>
                <ArrowUpRight aria-hidden="true" className="sx-finder-arrow h-5 w-5 shrink-0" />
              </Link>
            </li>
          );
        })}
        <li className="pt-4 md:hidden">
          <Button
            variant="secondary"
            className="w-full"
            aria-expanded={phoneList.showAll}
            onClick={phoneList.toggle}
          >
            {phoneList.showAll ? 'Show fewer' : `Show all ${PORTFOLIO.length} businesses`}
          </Button>
        </li>
      </ul>

      <div className="hidden lg:col-span-7 lg:block">
        <div className="sticky top-28">
          <div key={active.slug} className="sx-swap">
            <ProjectStage project={active} linked />
            <p className="mt-6 font-display text-2xl font-semibold text-[var(--color-fg)]">
              {active.headline}
            </p>
            <p className="mt-2 max-w-[58ch] text-[var(--color-fg-muted)]">{active.summary}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
