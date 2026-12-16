import React from 'react';

export const HeroBuildFallback: React.FC = () => {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="bg-build-grid absolute inset-0 opacity-60" />

      <div
        className="absolute inset-x-0 top-0 h-[540px]"
        style={{ background: 'var(--color-hero-wash)' }}
      />

      <svg
        viewBox="0 0 1200 700"
        fill="none"
        className="absolute inset-0 h-full w-full opacity-55"
        preserveAspectRatio="xMidYMid slice"
      >
        {/* Outer domain orbital trajectories */}
        <circle
          cx="928"
          cy="262"
          r="150"
          stroke="var(--color-accent)"
          strokeOpacity="0.12"
          strokeDasharray="3 7"
        />
        <circle
          cx="928"
          cy="262"
          r="210"
          stroke="var(--color-accent)"
          strokeOpacity="0.08"
          strokeDasharray="6 10"
        />

        <g stroke="var(--color-accent)" strokeOpacity="0.26" strokeWidth="1.2">
          <path className="hero-path-draw" d="M120 180 L380 260 L660 200 L928 262 L1080 180" />
          <path
            className="hero-path-draw"
            style={{ animationDelay: '180ms' }}
            d="M220 500 L440 380 L660 200 L840 460 L1060 520"
          />
          <path
            className="hero-path-draw"
            style={{ animationDelay: '280ms' }}
            d="M380 260 L440 380 L740 340 L928 262"
          />
          <path
            className="hero-path-draw"
            style={{ animationDelay: '360ms' }}
            d="M660 200 L740 340 L840 460"
          />
        </g>

        <g transform="translate(880, 290)">
          <circle cx="0" cy="-70" r="5" fill="var(--color-accent)" />
          <circle cx="95" cy="-70" r="5" fill="var(--color-accent-warm)" />
          <circle cx="48" cy="24" r="6" fill="var(--color-fg)" />
          <path
            className="hero-path-draw"
            style={{ animationDelay: '240ms' }}
            d="M4 -64 L45 18 M91 -64 L51 18 M6 -70 H89"
            stroke="var(--color-accent)"
            strokeOpacity="0.62"
            strokeWidth="1.8"
          />
          <circle
            cx="48"
            cy="-28"
            r="96"
            stroke="var(--color-accent)"
            strokeOpacity="0.22"
            strokeDasharray="4 6"
          />
        </g>

        {[
          [120, 180],
          [380, 260],
          [660, 200],
          [220, 500],
          [440, 380],
          [740, 340],
          [840, 460],
          [1080, 180],
          [928, 112],
          [1078, 262],
        ].map(([cx, cy], idx) => (
          <g key={idx}>
            <circle
              cx={cx}
              cy={cy}
              r="4"
              fill="var(--color-surface)"
              stroke="var(--color-accent)"
              strokeWidth="1.5"
            />
          </g>
        ))}
      </svg>
    </div>
  );
};
