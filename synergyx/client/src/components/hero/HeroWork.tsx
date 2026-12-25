import React from 'react';
import { Link } from 'react-router';
import {
  LazyMotion,
  m,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { PORTFOLIO, workImage, workSrcSet } from '@/config/portfolio';

const loadMotionFeatures = () => import('@/utils/motionFeatures').then((res) => res.default);

const bySlug = (slug: string) => PORTFOLIO.find((p) => p.slug === slug)!;

const SCREENS = [
  { project: bySlug('decode'), place: 'sx-collage-back', depth: 10 },
  { project: bySlug('avis-studio'), place: 'sx-collage-front', depth: 30 },
];
const PHONE = bySlug('sree-maya');

/** Layered collage of real client-facing screens that shifts gently with the pointer. */
export const HeroWork: React.FC = () => {
  const reduceMotion = useReducedMotion();
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const x = useSpring(pointerX, { stiffness: 70, damping: 18 });
  const y = useSpring(pointerY, { stiffness: 70, damping: 18 });

  const tiltX = useTransform(y, (value) => value * -7);
  const tiltY = useTransform(x, (value) => value * 9);
  const { scrollY } = useScroll();
  const scroll = useSpring(scrollY, { stiffness: 120, damping: 28, mass: 0.4 });

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (reduceMotion || event.pointerType !== 'mouse') return;
    const box = event.currentTarget.getBoundingClientRect();
    pointerX.set((event.clientX - box.left) / box.width - 0.5);
    pointerY.set((event.clientY - box.top) / box.height - 0.5);
  };
  const reset = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  return (
    <LazyMotion features={loadMotionFeatures}>
      <m.div
        className="sx-collage"
        style={{ rotateX: tiltX, rotateY: tiltY, transformPerspective: 1400 }}
        onPointerMove={onPointerMove}
        onPointerLeave={reset}
      >
        <span aria-hidden="true" className="sx-collage-arch" />
        <span aria-hidden="true" className="sx-collage-disc" />
        {SCREENS.map(({ project, place, depth }, index) => (
          <Layer
            key={project.slug}
            x={x}
            y={y}
            scroll={scroll}
            still={reduceMotion}
            depth={depth}
            className={place}
            order={index}
          >
            <Link
              to={`/work/${project.slug}`}
              aria-label={`See the ${project.name} project`}
              className="sx-window"
            >
              <span aria-hidden="true" className="sx-window-bar">
                <i />
                <i />
                <i />
              </span>
              <img
                src={workImage(project.slug)}
                srcSet={workSrcSet(project.slug)}
                sizes="(min-width: 1024px) 560px, 86vw"
                width={640}
                height={400}
                alt={`${project.name} website`}
                fetchPriority={index === 1 ? 'high' : 'auto'}
              />
            </Link>
          </Layer>
        ))}
        <span aria-hidden="true" className="sx-collage-shadow" />
        <Layer
          x={x}
          y={y}
          scroll={scroll}
          still={reduceMotion}
          depth={44}
          className="sx-collage-phone"
          order={2}
        >
          <Link
            to={`/work/${PHONE.slug}`}
            aria-label={`See the ${PHONE.name} project`}
            className="sx-handset"
          >
            <img
              src={workImage(PHONE.slug, '-mobile')}
              width={585}
              height={1266}
              alt={`${PHONE.name} website on a phone`}
            />
          </Link>
        </Layer>
      </m.div>
    </LazyMotion>
  );
};

const Layer: React.FC<{
  x: ReturnType<typeof useSpring>;
  y: ReturnType<typeof useSpring>;
  depth: number;
  order: number;
  scroll: ReturnType<typeof useSpring>;
  still: boolean | null;
  className: string;
  children: React.ReactNode;
}> = ({ x, y, scroll, still, depth, order, className, children }) => {
  const moveX = useTransform(x, (value) => value * depth);
  // Nearer layers travel further, both with the pointer and as the page scrolls.
  const moveY = useTransform(
    [y, scroll],
    ([pointer, scrolled]: number[]) => pointer * depth - (still ? 0 : (scrolled * depth) / 520)
  );
  return (
    <m.div style={{ x: moveX, y: moveY }} className={className}>
      <div className="sx-collage-enter" style={{ animationDelay: `${120 + order * 110}ms` }}>
        <div className="sx-collage-float" style={{ animationDelay: `${order * -2.3}s` }}>
          {children}
        </div>
      </div>
    </m.div>
  );
};
