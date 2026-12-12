import React from 'react';
import { Link } from 'react-router';
import { ArrowRight, MapPin } from 'lucide-react';
import { SITE_CONFIG } from '@/config/site';
import { ModuleCard } from '@/components/system/ModuleCard';
import { SectionWrapper } from '@/components/system/SectionWrapper';
import { SEOHead } from '@/components/system/SEOHead';

export const CareersPage: React.FC = () => {
  return (
    <>
      <SEOHead
        title="Careers & Internships"
        description="Explore open internship tracks and student builder roles at SynergyX."
        path="/careers"
      />
      <SectionWrapper
        eyebrow="Join the Crew"
        title="Student internships & contributor tracks."
        subtitle="Work on live web, design, AI, and SEO deliverables with direct mentorship from our studio leads."
      >
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          {[
            { label: 'Duration', val: SITE_CONFIG.internshipOverview.duration },
            { label: 'Stipend', val: SITE_CONFIG.internshipOverview.compensation },
            { label: 'Format', val: SITE_CONFIG.internshipOverview.mode },
            { label: 'Credential', val: SITE_CONFIG.internshipOverview.certification },
          ].map((item) => (
            <ModuleCard key={item.label} variant="none">
              <p className="text-xs font-semibold text-[var(--color-accent-text)]">{item.label}</p>
              <p className="text-sm text-[var(--color-fg)] mt-1.5">{item.val}</p>
            </ModuleCard>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {SITE_CONFIG.careers.map((role) => (
            <ModuleCard
              key={role.slug}
              code={role.track}
              status="OPEN"
              statusTone="live"
              variant="secondary"
              interactive
              className="flex flex-col justify-between"
            >
              <div>
                <h2 className="type-h3 font-bold text-[var(--color-fg)] mb-2">{role.title}</h2>
                <div className="flex flex-wrap gap-3 text-xs text-[var(--color-fg-subtle)] mb-4">
                  <span>{role.type}</span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" /> {role.location}
                  </span>
                </div>
                <p className="text-sm text-[var(--color-fg-muted)] leading-relaxed mb-6">
                  {role.summary}
                </p>
              </div>
              <div className="border-t border-[var(--color-divider)] pt-4">
                <Link
                  to={`/careers/${role.slug}`}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--color-accent-text)] hover:underline"
                >
                  Inspect Role &amp; Apply
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </ModuleCard>
          ))}
        </div>
      </SectionWrapper>
    </>
  );
};
