import React from 'react';

interface WorkMockupPreviewProps {
  slug: string;
  category: string;
}

export const WorkMockupPreview: React.FC<WorkMockupPreviewProps> = ({ slug, category }) => {
  return (
    <div
      aria-hidden="true"
      className="relative mb-5 h-44 w-full overflow-hidden rounded-xl border border-[var(--color-border)] bg-[#12212e]"
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            slug === 'jj-canteen-portal'
              ? 'linear-gradient(135deg, #12212e 0%, #1b364a 65%, rgba(10,111,140,0.55) 125%)'
              : slug === 'payslip-system'
                ? 'linear-gradient(145deg, #12212e 0%, #1e2e42 65%, rgba(10,111,140,0.45) 125%)'
                : 'linear-gradient(155deg, #12212e 0%, #1a3245 65%, rgba(21,188,223,0.28) 125%)',
        }}
      />

      {slug === 'jj-canteen-portal' ? (
        <div className="absolute inset-x-4 bottom-0 top-4 rounded-t-xl bg-white p-3 shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-900/10 pb-2">
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-600" />
              <span className="font-mono text-[9px] font-semibold uppercase tracking-wider text-[#12212e]">
                ORDER QUEUE
              </span>
            </div>
            <span className="rounded bg-[#0a6f8c]/10 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-[#0a6f8c]">
              -40% WAIT
            </span>
          </div>
          <div className="mt-2.5 grid grid-cols-3 gap-2">
            <div className="rounded-lg border border-slate-900/10 bg-[#f2f1f0] p-2">
              <div className="h-1.5 w-8 rounded bg-[#12212e]/25" />
              <div className="mt-2 h-5 rounded bg-white" />
            </div>
            <div className="rounded-lg border border-[#0a6f8c]/40 bg-[#0a6f8c]/8 p-2 transition-transform duration-300 group-hover:-translate-y-0.5">
              <div className="h-1.5 w-9 rounded bg-[#0a6f8c]" />
              <div className="mt-2 flex items-center justify-between">
                <span className="font-mono text-[8px] font-bold text-[#12212e]">#104</span>
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
              </div>
            </div>
            <div className="rounded-lg border border-slate-900/10 bg-[#f2f1f0] p-2">
              <div className="h-1.5 w-7 rounded bg-[#12212e]/25" />
              <div className="mt-2 h-5 rounded bg-white" />
            </div>
          </div>
          <div className="mt-2.5 flex items-center gap-2">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#12212e]/10">
              <div className="h-full w-3/4 rounded-full bg-[#0a6f8c] transition-all duration-300 group-hover:w-5/6" />
            </div>
            <span className="font-mono text-[8px] font-semibold text-[#525e6e]">LIVE</span>
          </div>
        </div>
      ) : slug === 'payslip-system' ? (
        <div className="absolute inset-4 flex gap-2">
          <div className="w-10 rounded-lg bg-white/95 p-1.5 shadow">
            <div className="mx-auto h-3.5 w-3.5 rounded-full bg-[#0a6f8c]" />
            <div className="mt-2.5 space-y-1.5">
              <div className="h-1.5 rounded bg-[#12212e]/15" />
              <div className="h-1.5 rounded bg-[#0a6f8c]/65" />
              <div className="h-1.5 rounded bg-[#12212e]/15" />
            </div>
          </div>
          <div className="flex-1 rounded-lg bg-white/95 p-2.5 shadow">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[9px] font-bold text-[#12212e]">
                FACULTY PAYSLIPS
              </span>
              <span className="rounded bg-emerald-50 px-1.5 py-0.5 font-mono text-[8px] font-semibold text-emerald-800">
                500+ AUTH
              </span>
            </div>
            <div className="mt-2 space-y-1.5">
              {['PDF_BATCH_OCT', 'PDF_BATCH_NOV'].map((row) => (
                <div
                  key={row}
                  className="flex items-center justify-between rounded border border-slate-900/10 bg-[#f2f1f0] px-2 py-1"
                >
                  <div className="flex items-center gap-1.5">
                    <span className="flex h-3 w-3 items-center justify-center rounded-full bg-emerald-600 text-[7px] font-bold text-white">
                      ✓
                    </span>
                    <span className="font-mono text-[8px] font-semibold text-[#12212e]">{row}</span>
                  </div>
                  <span className="h-1.5 w-8 rounded bg-[#0a6f8c]/55" />
                </div>
              ))}
              <div className="flex items-center justify-between rounded border border-[#0a6f8c]/35 bg-[#0a6f8c]/8 px-2 py-1">
                <span className="font-mono text-[8px] font-semibold text-[#0a6f8c]">
                  ENCRYPTED EXPORT
                </span>
                <span className="h-1.5 w-6 rounded bg-[#0a6f8c]" />
              </div>
            </div>
          </div>
        </div>
      ) : slug === 'techfest-visual-identity' ? (
        <div className="absolute inset-0 flex items-center justify-center gap-2.5 pt-4">
          <div className="h-24 w-16 -rotate-6 rounded-lg bg-white p-2 shadow-lg transition-transform duration-300 group-hover:-rotate-12">
            <div className="h-1.5 w-3/4 rounded bg-[#0a6f8c]/70" />
            <div className="mt-2 h-12 rounded bg-[#f2f1f0]" />
            <div className="mt-2 h-1.5 w-1/2 rounded bg-[#12212e]/20" />
          </div>
          <div className="z-10 h-28 w-20 rounded-lg bg-white p-2 shadow-2xl ring-2 ring-[#0a6f8c]/45 transition-transform duration-300 group-hover:scale-105">
            <div className="h-2 w-4/5 rounded bg-[#0a6f8c]" />
            <div className="mt-2 flex h-14 items-center justify-center rounded border border-slate-900/10 bg-[#f2f1f0]">
              <div className="h-6 w-6 rotate-45 border border-[#0a6f8c] bg-[#12212e]/15" />
            </div>
            <div className="mx-auto mt-2 h-2.5 w-10 rounded-full bg-[#12212e]" />
          </div>
          <div className="h-24 w-16 rotate-6 rounded-lg bg-white p-2 shadow-lg transition-transform duration-300 group-hover:rotate-12">
            <div className="h-1.5 w-3/4 rounded bg-[#12212e]/40" />
            <div className="mt-2 h-12 rounded bg-[#f2f1f0]" />
            <div className="mt-2 h-1.5 w-1/2 rounded bg-[#12212e]/20" />
          </div>
        </div>
      ) : (
        <div className="absolute inset-4 rounded-lg bg-white/95 p-3 shadow">
          <div className="h-2 w-1/3 rounded bg-[#0a6f8c]/70" />
          <div className="mt-3 space-y-2">
            <div className="h-2 rounded bg-[#12212e]/10" />
            <div className="h-2 w-4/5 rounded bg-[#12212e]/10" />
          </div>
        </div>
      )}

      <span className="absolute left-3 top-2.5 rounded-full bg-white/95 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#12212e] shadow-xs">
        {category}
      </span>
    </div>
  );
};
