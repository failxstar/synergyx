import React from 'react';

interface WorkMockupPreviewProps {
  slug: string;
  category: string;
}

export const WorkMockupPreview: React.FC<WorkMockupPreviewProps> = ({ slug, category }) => {
  return (
    <div
      aria-hidden="true"
      className="relative mb-5 h-44 w-full overflow-hidden rounded-xl border border-white/10 bg-midnight"
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            slug === 'jj-canteen-portal'
              ? 'linear-gradient(135deg, #060b16 0%, #0f1e3a 65%, rgba(34,211,238,0.28) 125%)'
              : slug === 'payslip-system'
                ? 'linear-gradient(145deg, #070b17 0%, #161838 65%, rgba(124,58,237,0.32) 125%)'
                : 'linear-gradient(155deg, #060b16 0%, #10253c 65%, rgba(59,130,246,0.34) 125%)',
        }}
      />

      {slug === 'jj-canteen-portal' ? (
        <div className="absolute inset-x-4 bottom-0 top-4 rounded-t-xl border border-white/15 bg-navy-surface/95 p-3 shadow-2xl">
          <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-status-live" />
              <span className="font-mono text-[9px] uppercase tracking-wider text-offwhite">
                ORDER QUEUE
              </span>
            </div>
            <span className="rounded bg-cyan-telemetry/15 px-1.5 py-0.5 font-mono text-[9px] text-cyan-telemetry">
              -40% WAIT
            </span>
          </div>
          <div className="mt-2.5 grid grid-cols-3 gap-2">
            <div className="rounded-lg border border-white/10 bg-midnight/90 p-2">
              <div className="h-1.5 w-8 rounded bg-white/30" />
              <div className="mt-2 h-5 rounded bg-white/5" />
            </div>
            <div className="rounded-lg border border-cyan-telemetry/45 bg-cyan-telemetry/10 p-2 transition-transform duration-300 group-hover:-translate-y-0.5">
              <div className="h-1.5 w-9 rounded bg-cyan-telemetry" />
              <div className="mt-2 flex items-center justify-between">
                <span className="font-mono text-[8px] text-offwhite">#104</span>
                <span className="h-1.5 w-1.5 rounded-full bg-status-live" />
              </div>
            </div>
            <div className="rounded-lg border border-white/10 bg-midnight/90 p-2">
              <div className="h-1.5 w-7 rounded bg-white/30" />
              <div className="mt-2 h-5 rounded bg-white/5" />
            </div>
          </div>
          <div className="mt-2.5 flex items-center gap-2">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
              <div className="h-full w-3/4 rounded-full bg-gradient-to-r from-electric to-cyan-telemetry transition-all duration-300 group-hover:w-5/6" />
            </div>
            <span className="font-mono text-[8px] text-slate-muted">LIVE</span>
          </div>
        </div>
      ) : slug === 'payslip-system' ? (
        <div className="absolute inset-4 flex gap-2">
          <div className="w-10 rounded-lg border border-white/10 bg-navy-surface/95 p-1.5">
            <div className="mx-auto h-3.5 w-3.5 rounded-full bg-violet-accent/70" />
            <div className="mt-2.5 space-y-1.5">
              <div className="h-1.5 rounded bg-white/15" />
              <div className="h-1.5 rounded bg-cyan-telemetry/70" />
              <div className="h-1.5 rounded bg-white/15" />
            </div>
          </div>
          <div className="flex-1 rounded-lg border border-white/15 bg-navy-surface/95 p-2.5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[9px] text-offwhite">FACULTY PAYSLIPS</span>
              <span className="rounded bg-status-live/15 px-1.5 py-0.5 font-mono text-[8px] text-status-live">
                500+ AUTH
              </span>
            </div>
            <div className="mt-2 space-y-1.5">
              {['PDF_BATCH_OCT', 'PDF_BATCH_NOV'].map((row) => (
                <div
                  key={row}
                  className="flex items-center justify-between rounded border border-white/10 bg-midnight/85 px-2 py-1"
                >
                  <div className="flex items-center gap-1.5">
                    <span className="flex h-3 w-3 items-center justify-center rounded-full bg-status-live/25 text-[8px] text-status-live">
                      ✓
                    </span>
                    <span className="font-mono text-[8px] text-slate-copy">{row}</span>
                  </div>
                  <span className="h-1.5 w-8 rounded bg-electric-bright/60" />
                </div>
              ))}
              <div className="flex items-center justify-between rounded border border-cyan-telemetry/35 bg-cyan-telemetry/5 px-2 py-1">
                <span className="font-mono text-[8px] text-cyan-telemetry">ENCRYPTED EXPORT</span>
                <span className="h-1.5 w-6 rounded bg-cyan-telemetry" />
              </div>
            </div>
          </div>
        </div>
      ) : slug === 'techfest-visual-identity' ? (
        <div className="absolute inset-0 flex items-center justify-center gap-2.5 pt-4">
          <div className="h-24 w-16 -rotate-6 rounded-lg border border-white/15 bg-navy-surface p-2 shadow-lg transition-transform duration-300 group-hover:-rotate-12">
            <div className="h-1.5 w-3/4 rounded bg-cyan-telemetry/70" />
            <div className="mt-2 h-12 rounded bg-white/5" />
            <div className="mt-2 h-1.5 w-1/2 rounded bg-white/20" />
          </div>
          <div className="z-10 h-28 w-20 rounded-lg border border-cyan-telemetry/55 bg-navy-elevated p-2 shadow-2xl transition-transform duration-300 group-hover:scale-105">
            <div className="h-2 w-4/5 rounded bg-gradient-to-r from-cyan-telemetry to-electric-bright" />
            <div className="mt-2 flex h-14 items-center justify-center rounded border border-white/10 bg-midnight">
              <div className="h-6 w-6 rotate-45 border border-cyan-telemetry/70 bg-electric/25" />
            </div>
            <div className="mx-auto mt-2 h-2.5 w-10 rounded-full bg-electric" />
          </div>
          <div className="h-24 w-16 rotate-6 rounded-lg border border-white/15 bg-navy-surface p-2 shadow-lg transition-transform duration-300 group-hover:rotate-12">
            <div className="h-1.5 w-3/4 rounded bg-violet-accent/70" />
            <div className="mt-2 h-12 rounded bg-white/5" />
            <div className="mt-2 h-1.5 w-1/2 rounded bg-white/20" />
          </div>
        </div>
      ) : (
        <div className="absolute inset-4 rounded-lg border border-white/15 bg-navy-surface/90 p-3">
          <div className="h-2 w-1/3 rounded bg-cyan-telemetry/60" />
          <div className="mt-3 space-y-2">
            <div className="h-2 rounded bg-white/10" />
            <div className="h-2 w-4/5 rounded bg-white/10" />
          </div>
        </div>
      )}

      <span className="absolute left-3 top-2.5 rounded-full border border-white/15 bg-midnight/85 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-cyan-telemetry">
        {category}
      </span>
    </div>
  );
};
