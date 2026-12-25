import React from 'react';
import { cn } from '@/utils/cn';

interface WorkMockupPreviewProps {
  slug: string;
  title: string;
  category: string;
  screenshotUrl?: string;
  heightClass?: string;
  className?: string;
}

export const WorkMockupPreview: React.FC<WorkMockupPreviewProps> = ({
  slug,
  title,
  category,
  screenshotUrl,
  heightClass = 'h-44',
  className,
}) => {
  if (screenshotUrl && screenshotUrl.trim().length > 0) {
    return (
      <div
        className={cn(
          'relative mb-5 w-full overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-elevated)]',
          heightClass,
          className
        )}
      >
        <img
          src={screenshotUrl}
          alt={`${title} application screenshot`}
          width={640}
          height={360}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
        />
        <span className="absolute left-3 top-2.5 rounded-full bg-white/95 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#12212e] shadow-xs">
          {category}
        </span>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={cn(
        'relative mb-5 w-full overflow-hidden rounded-xl border border-[var(--color-border)] bg-[#0f1724]',
        heightClass,
        className
      )}
    >
      <div
        className="absolute inset-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
        style={{
          background:
            slug === 'ai-discovery-brief-engine'
              ? 'linear-gradient(135deg, #171813 0%, #2a2b23 65%, rgba(102,116,63,0.45) 125%)'
              : slug === 'enquiry-admin-operations'
                ? 'linear-gradient(145deg, #171813 0%, #26271f 65%, rgba(138,85,39,0.4) 125%)'
                : 'linear-gradient(155deg, #171813 0%, #24261d 65%, rgba(122,138,104,0.45) 125%)',
        }}
      />

      {slug === 'ai-discovery-brief-engine' ? (
        <div className="absolute inset-x-4 bottom-0 top-9 rounded-t-xl bg-white p-3 shadow-xl transition-transform duration-300 group-hover:-translate-y-0.5">
          <div className="flex items-center justify-between border-b border-slate-900/10 pb-2">
            <span className="font-mono text-[9px] font-semibold uppercase tracking-wider text-[#12212e]">
              AI DISCOVERY PIPELINE
            </span>
            <span className="rounded bg-[#4f5a34]/10 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-[#4f5a34]">
              ZOD BRIEF
            </span>
          </div>
          <div className="mt-2.5 space-y-2">
            <div className="ml-auto w-4/5 rounded-lg bg-[#4f5a34] px-2.5 py-1.5 font-mono text-[8px] text-white">
              Need an API-backed workflow platform...
            </div>
            <div className="rounded-lg border border-slate-900/10 bg-[#f2f1f0] p-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[8px] font-bold text-[#12212e]">
                  AiProjectBriefSchema
                </span>
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
              </div>
              <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                <div className="h-2 rounded bg-[#4f5a34]/25" />
                <div className="h-2 rounded bg-[#12212e]/20" />
                <div className="h-2 rounded bg-emerald-600/35" />
              </div>
            </div>
          </div>
        </div>
      ) : slug === 'enquiry-admin-operations' ? (
        <div className="absolute inset-4 top-9 flex gap-2 transition-transform duration-300 group-hover:-translate-y-0.5">
          <div className="w-10 rounded-lg bg-white/95 p-1.5 shadow">
            <div className="mx-auto h-3.5 w-3.5 rounded-full bg-[#4f5a34]" />
            <div className="mt-2.5 space-y-1.5">
              <div className="h-1.5 rounded bg-[#4f5a34]/70" />
              <div className="h-1.5 rounded bg-[#12212e]/15" />
              <div className="h-1.5 rounded bg-[#12212e]/15" />
            </div>
          </div>
          <div className="flex-1 rounded-lg bg-white/95 p-2.5 shadow">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[9px] font-bold text-[#12212e]">
                ADMIN OPERATIONS
              </span>
              <span className="rounded bg-emerald-50 px-1.5 py-0.5 font-mono text-[8px] font-semibold text-emerald-800">
                RBAC JWT
              </span>
            </div>
            <div className="mt-2 space-y-1.5">
              {['SYN-ENQUIRY-01', 'SYN-ENQUIRY-02'].map((row) => (
                <div
                  key={row}
                  className="flex items-center justify-between rounded border border-slate-900/10 bg-[#f2f1f0] px-2 py-1"
                >
                  <span className="font-mono text-[8px] font-semibold text-[#12212e]">{row}</span>
                  <span className="h-1.5 w-8 rounded bg-[#4f5a34]/55" />
                </div>
              ))}
              <div className="flex items-center justify-between rounded border border-[#4f5a34]/35 bg-[#4f5a34]/10 px-2 py-1">
                <span className="font-mono text-[8px] font-semibold text-[#4f5a34]">
                  CSV EXPORT READY
                </span>
                <span className="h-1.5 w-6 rounded bg-[#4f5a34]" />
              </div>
            </div>
          </div>
        </div>
      ) : slug === 'browser-local-qr-studio' ? (
        <div className="absolute inset-x-4 bottom-0 top-9 flex items-center justify-between gap-4 rounded-t-xl bg-white p-3.5 shadow-xl transition-transform duration-300 group-hover:-translate-y-0.5">
          <div className="space-y-2 flex-1">
            <div className="font-mono text-[9px] font-bold text-[#12212e]">LOCAL QR ENCODER</div>
            <div className="h-2.5 w-full rounded bg-[#f2f1f0]" />
            <div className="h-2.5 w-4/5 rounded bg-[#f2f1f0]" />
            <div className="flex gap-1.5 pt-1">
              <span className="rounded bg-[#4f5a34] px-2 py-0.5 font-mono text-[8px] font-semibold text-white">
                PNG
              </span>
              <span className="rounded border border-slate-300 px-2 py-0.5 font-mono text-[8px] font-semibold text-[#12212e]">
                SVG
              </span>
            </div>
          </div>
          <div className="grid h-16 w-16 shrink-0 grid-cols-3 gap-1 rounded-lg border border-slate-900/15 bg-white p-1.5">
            <div className="rounded-[2px] bg-[#12212e]" />
            <div className="rounded-[2px] bg-[#4f5a34]/35" />
            <div className="rounded-[2px] bg-[#12212e]" />
            <div className="rounded-[2px] bg-[#4f5a34]/45" />
            <div className="rounded-[2px] bg-[#4f5a34]" />
            <div className="rounded-[2px] bg-[#12212e]/25" />
            <div className="rounded-[2px] bg-[#12212e]" />
            <div className="rounded-[2px] bg-[#12212e]/30" />
            <div className="rounded-[2px] bg-[#4f5a34]" />
          </div>
        </div>
      ) : (
        <div className="absolute inset-4 top-9 rounded-lg bg-white/95 p-3 shadow">
          <div className="h-2 w-1/3 rounded bg-[#4f5a34]/70" />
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
