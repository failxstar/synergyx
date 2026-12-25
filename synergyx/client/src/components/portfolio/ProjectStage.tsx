import React, { useRef } from 'react';
import { Link } from 'react-router';
import { LazyMotion, m, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { workImage, workSrcSet, type PortfolioProject } from '@/config/portfolio';
import { cn } from '@/utils/cn';

const loadMotionFeatures = () => import('@/utils/motionFeatures').then((res) => res.default);

interface ProjectStageProps {
  project: PortfolioProject;
  /** Link the stage to the case study. */
  linked?: boolean;
  priority?: boolean;
  className?: string;
}

/** A project's real screens on a backdrop taken from its own identity. */
export const ProjectStage: React.FC<ProjectStageProps> = ({
  project,
  linked = false,
  priority = false,
  className,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const phoneY = useTransform(scrollYProgress, [0, 1], reduceMotion ? [0, 0] : [36, -36]);

  const stage = (
    <div ref={ref} className="sx-stage" style={{ backgroundColor: project.tone }}>
      <div className="sx-stage-screen">
        <img
          src={workImage(project.slug)}
          srcSet={workSrcSet(project.slug)}
          sizes="(min-width: 1024px) 640px, 90vw"
          width={1200}
          height={750}
          loading={priority ? 'eager' : 'lazy'}
          alt={`${project.name} website on a desktop screen`}
        />
      </div>
      <m.div style={{ y: phoneY }} className="sx-stage-phone">
        <img
          src={workImage(project.slug, '-mobile')}
          width={585}
          height={1266}
          loading="lazy"
          alt=""
          aria-hidden="true"
        />
      </m.div>
    </div>
  );

  return (
    <LazyMotion features={loadMotionFeatures}>
      <div className={cn('min-w-0', className)}>
        {linked ? (
          // The text link beside the stage is the accessible route; this one is a larger click target.
          <Link to={`/work/${project.slug}`} tabIndex={-1} aria-hidden="true" className="block">
            {stage}
          </Link>
        ) : (
          stage
        )}
      </div>
    </LazyMotion>
  );
};
