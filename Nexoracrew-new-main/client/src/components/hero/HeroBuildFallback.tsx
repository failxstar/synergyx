import React from 'react';

export const HeroBuildFallback: React.FC = () => {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Subtle architectural grid */}
      <div className="bg-build-grid absolute inset-0 opacity-65" />

      {/* Restrained single hero wash */}
      <div
        className="absolute inset-x-0 top-0 h-[520px]"
        style={{
          background:
            'radial-gradient(60% 65% at 68% 36%, rgba(10, 111, 140, 0.11) 0%, rgba(18, 33, 46, 0.04) 45%, transparent 100%)',
        }}
      />

      {/* Node-and-connection architecture converging toward SynergyX mark */}
      <svg
        viewBox="0 0 1200 700"
        fill="none"
        className="absolute inset-0 h-full w-full opacity-55"
        preserveAspectRatio="xMidYMid slice"
      >
        <g stroke="#0A6F8C" strokeOpacity="0.22" strokeWidth="1.2">
          <path d="M120 180 L380 260 L660 200 L920 310 L1080 180" />
          <path d="M220 500 L440 380 L660 200 L840 460 L1060 520" />
          <path d="M380 260 L440 380 L740 340 L920 310" />
          <path d="M660 200 L740 340 L840 460" />
        </g>

        {/* Central assembled SynergyX node cluster */}
        <g transform="translate(880, 290)">
          <circle cx="0" cy="-70" r="5" fill="#0A6F8C" />
          <circle cx="95" cy="-70" r="5" fill="#475569" />
          <circle cx="48" cy="24" r="6" fill="#12212E" />
          <path
            d="M4 -64 L45 18 M91 -64 L51 18 M6 -70 H89"
            stroke="#0A6F8C"
            strokeOpacity="0.55"
            strokeWidth="1.8"
          />
          <circle
            cx="48"
            cy="-28"
            r="96"
            stroke="#0A6F8C"
            strokeOpacity="0.16"
            strokeDasharray="4 6"
          />
        </g>

        {/* Peripheral blueprint nodes */}
        {[
          [120, 180],
          [380, 260],
          [660, 200],
          [220, 500],
          [440, 380],
          [740, 340],
          [840, 460],
          [1080, 180],
        ].map(([cx, cy], idx) => (
          <g key={idx}>
            <circle cx={cx} cy={cy} r="4" fill="#FFFFFF" stroke="#0A6F8C" strokeWidth="1.5" />
          </g>
        ))}
      </svg>
    </div>
  );
};
