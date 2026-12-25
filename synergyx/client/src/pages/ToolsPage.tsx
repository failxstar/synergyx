import React, { useEffect, useState } from 'react';
import { Link } from 'react-router';
import QRCode from 'qrcode';
import {
  AlertCircle,
  Download,
  FileText,
  Image as ImageIcon,
  QrCode,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import { SITE_CONFIG } from '@/config/site';
import { browserTools } from '@/config/tools';
import { Button } from '@/components/system/Button';
import { ModuleCard } from '@/components/system/ModuleCard';
import { Reveal } from '@/components/system/Reveal';
import { SectionWrapper } from '@/components/system/SectionWrapper';
import { SEOHead } from '@/components/system/SEOHead';
import { DocumentConverterTool } from '@/components/tools/DocumentConverterTool';
import { ImageConverterTool } from '@/components/tools/ImageConverterTool';
import { cn } from '@/utils/cn';

const DEFAULT_QR_FG = '#23231F';
const DEFAULT_QR_BG = '#FFFFFF';
const MAX_QR_LENGTH = 1500;

const TOOL_ICONS = [QrCode, ImageIcon, FileText];

/** One tool's band: heading and tool panel swap sides from one band to the next. */
const ToolBand: React.FC<{ index: number; note: string; children: React.ReactNode }> = ({
  index,
  note,
  children,
}) => {
  const tool = browserTools[index];
  const Icon = TOOL_ICONS[index];
  const flipped = index % 2 === 1;
  return (
    <div
      className={cn(
        'border-t border-[var(--color-border-strong)] py-12 md:py-20',
        flipped && 'sx-sage'
      )}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div
            className={cn(
              'mb-8 flex flex-col gap-4 md:items-end md:gap-10',
              flipped ? 'md:flex-row-reverse' : 'md:flex-row'
            )}
          >
            <div className="shrink-0">
              <span className="mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-[var(--color-accent)] text-[var(--color-on-accent,#fff)]">
                <Icon aria-hidden="true" className="h-6 w-6" />
              </span>
              <h2
                id={tool.id}
                className="tools-section-heading type-h2 scroll-mt-28 font-bold text-[var(--color-fg)] md:max-w-[14ch]"
              >
                {tool.name}
              </h2>
            </div>
            <p
              className={cn(
                'max-w-[55ch] border-l-4 border-[var(--color-accent)] pl-4 text-base leading-relaxed text-[var(--color-fg-muted)]',
                flipped ? 'md:mr-auto' : 'md:ml-auto'
              )}
            >
              {tool.description} {note}
            </p>
          </div>
        </Reveal>
        <div className={cn('sx-tool-frame lg:w-[92%]', flipped ? 'lg:mr-auto' : 'lg:ml-auto')}>
          {children}
        </div>
      </div>
    </div>
  );
};

export const ToolsPage: React.FC = () => {
  const defaultQrUrl = SITE_CONFIG.brand.siteUrl;
  const [qrText, setQrText] = useState(defaultQrUrl);
  const [qrFg, setQrFg] = useState(DEFAULT_QR_FG);
  const [qrBg, setQrBg] = useState(DEFAULT_QR_BG);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [qrSvg, setQrSvg] = useState('');
  const [encodeError, setEncodeError] = useState<string | null>(null);

  const trimmedText = qrText.trim();
  const validationError =
    trimmedText.length === 0
      ? 'Enter a URL or text payload to generate a QR code.'
      : trimmedText.length > MAX_QR_LENGTH
        ? `Payload exceeds ${MAX_QR_LENGTH} characters (${trimmedText.length}/${MAX_QR_LENGTH}).`
        : null;

  useEffect(() => {
    if (validationError) {
      setQrDataUrl('');
      setQrSvg('');
      setEncodeError(null);
      return;
    }

    let cancelled = false;
    setEncodeError(null);

    Promise.all([
      QRCode.toDataURL(trimmedText, {
        width: 360,
        margin: 2,
        color: { dark: qrFg, light: qrBg },
      }),
      QRCode.toString(trimmedText, {
        type: 'svg',
        margin: 2,
        color: { dark: qrFg, light: qrBg },
      }),
    ])
      .then(([pngUrl, svgMarkup]) => {
        if (cancelled) return;
        setQrDataUrl(pngUrl);
        setQrSvg(svgMarkup);
      })
      .catch(() => {
        if (cancelled) return;
        setQrDataUrl('');
        setQrSvg('');
        setEncodeError('Could not encode this payload. Shorten the input or adjust characters.');
      });

    return () => {
      cancelled = true;
    };
  }, [trimmedText, qrFg, qrBg, validationError]);

  const triggerDownload = (href: string, filename: string) => {
    const link = document.createElement('a');
    link.href = href;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadSvg = () => {
    if (!qrSvg) return;
    const blob = new Blob([qrSvg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    triggerDownload(url, 'insyraa-qr.svg');
    window.setTimeout(() => URL.revokeObjectURL(url), 100);
  };

  const handleReset = () => {
    setQrText(defaultQrUrl);
    setQrFg(DEFAULT_QR_FG);
    setQrBg(DEFAULT_QR_BG);
    setEncodeError(null);
  };

  const activeError = validationError || encodeError;

  return (
    <>
      <SEOHead
        title="QR Generator, Image Compressor & PDF Converter"
        description="Private browser-local QR code, image, PDF, and document conversion tools from INSYRAA. Your files stay on your device."
        path="/tools"
        breadcrumbs={[{ name: 'Browser Tools', path: '/tools' }]}
        jsonLd={browserTools.map(({ id, name, description }) => ({
          '@id': `${SITE_CONFIG.brand.siteUrl}/tools#${id}`,
          url: `${SITE_CONFIG.brand.siteUrl}/tools#${id}`,
          '@type': 'WebApplication',
          name,
          description,
          applicationCategory: 'UtilitiesApplication',
          operatingSystem: 'Any',
        }))}
      />
      <SectionWrapper
        eyebrow="Client-Side Utility"
        title="INSYRAA Browser Tools."
        asH1
        subtitle="Generate QR codes, resize images or convert documents in your browser without uploading files."
        className="py-10 md:py-14 [&>div>div]:mb-8"
      >
        <nav aria-label="Jump to a browser tool" className="grid gap-4 md:grid-cols-3">
          {browserTools.map((tool, index) => {
            const Icon = TOOL_ICONS[index];
            return (
              <a
                key={tool.id}
                href={`#${tool.id}`}
                aria-label={tool.name}
                className={cn(
                  'sx-lift group flex items-center gap-4 rounded-2xl border border-[var(--color-border-strong)] bg-[var(--color-surface)] p-5 md:flex-col md:items-start',
                  index === 1 && 'md:translate-y-6'
                )}
              >
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[var(--color-badge-active-bg)] text-[var(--color-accent-text)] transition-transform duration-300 group-hover:-rotate-6">
                  <Icon aria-hidden="true" className="h-6 w-6" />
                </span>
                <span className="font-display text-lg font-bold text-[var(--color-fg)]">
                  {tool.name}
                </span>
              </a>
            );
          })}
        </nav>
      </SectionWrapper>

      <ToolBand
        index={0}
        note="Choose SVG for print or PNG for screens. Test the code with your camera before sharing it."
      >
        <ModuleCard code="QR Studio" status="Client-Side" statusTone="live">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--color-badge-active-bd)] bg-[var(--color-badge-active-bg)] text-[var(--color-accent-text)]">
                    <QrCode className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="type-h3 font-bold text-[var(--color-fg)]">
                      Payload &amp; Style
                    </h2>
                    <p className="text-xs text-[var(--color-fg-subtle)]">
                      Instant reactive preview ({trimmedText.length}/{MAX_QR_LENGTH} chars)
                    </p>
                  </div>
                </div>
                <Button variant="ghost" size="sm" onClick={handleReset}>
                  <RotateCcw className="h-3.5 w-3.5" /> Reset
                </Button>
              </div>

              <div>
                <label
                  htmlFor="qr-content"
                  className="block text-sm font-medium text-[var(--color-fg)] mb-1.5"
                >
                  Target URL or Text
                </label>
                <textarea
                  id="qr-content"
                  rows={4}
                  value={qrText}
                  onChange={(e) => setQrText(e.target.value)}
                  aria-invalid={Boolean(activeError)}
                  aria-describedby={activeError ? 'qr-content-error' : 'qr-content-hint'}
                  placeholder="https://your-domain.com"
                  className={`w-full rounded-xl border bg-[var(--color-bg)] px-3.5 py-2.5 text-sm text-[var(--color-fg)] placeholder:text-[var(--color-fg-subtle)] focus:outline-none ${
                    activeError
                      ? 'border-[var(--color-accent-warm)]'
                      : 'border-[var(--color-border-strong)] focus:border-[var(--color-accent)]'
                  }`}
                />
                {activeError ? (
                  <p
                    id="qr-content-error"
                    role="alert"
                    className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[var(--color-accent-warm)]"
                  >
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>{activeError}</span>
                  </p>
                ) : (
                  <p id="qr-content-hint" className="mt-1.5 text-xs text-[var(--color-fg-subtle)]">
                    Accepts HTTPS URLs, plain text, vCard strings, or configuration payloads.
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="qr-fg"
                    className="block text-xs font-medium text-[var(--color-fg-subtle)] mb-1.5"
                  >
                    Foreground Colour ({qrFg.toUpperCase()})
                  </label>
                  <input
                    id="qr-fg"
                    type="color"
                    value={qrFg}
                    onChange={(e) => setQrFg(e.target.value)}
                    className="h-11 w-full rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-bg)] p-1 cursor-pointer"
                  />
                </div>
                <div>
                  <label
                    htmlFor="qr-bg"
                    className="block text-xs font-medium text-[var(--color-fg-subtle)] mb-1.5"
                  >
                    Background Colour ({qrBg.toUpperCase()})
                  </label>
                  <input
                    id="qr-bg"
                    type="color"
                    value={qrBg}
                    onChange={(e) => setQrBg(e.target.value)}
                    className="h-11 w-full rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-bg)] p-1 cursor-pointer"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <Button
                  variant="primary"
                  size="md"
                  disabled={!qrDataUrl || Boolean(activeError)}
                  onClick={() => triggerDownload(qrDataUrl, 'insyraa-qr.png')}
                >
                  <Download className="h-4 w-4" /> Download PNG
                </Button>
                <Button
                  variant="secondary"
                  size="md"
                  disabled={!qrSvg || Boolean(activeError)}
                  onClick={handleDownloadSvg}
                >
                  <Download className="h-4 w-4" /> Download SVG
                </Button>
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col items-center justify-center rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg)] p-8 text-center">
              {qrDataUrl && !activeError ? (
                <div className="space-y-4">
                  <img
                    src={qrDataUrl}
                    alt="Generated QR code preview"
                    width={240}
                    height={240}
                    className="mx-auto rounded-xl border border-[var(--color-border)] bg-white p-2 shadow-sm"
                  />
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-badge-live-bd)] bg-[var(--color-badge-live-bg)] px-3 py-1 text-xs font-medium text-[var(--color-badge-live-fg)]">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>Generated locally in browser memory</span>
                  </div>
                </div>
              ) : (
                <div className="py-12 space-y-2 max-w-xs">
                  <QrCode className="mx-auto h-10 w-10 text-[var(--color-fg-subtle)] opacity-50" />
                  <p className="text-sm font-medium text-[var(--color-fg)]">QR preview paused</p>
                  <p className="text-xs text-[var(--color-fg-subtle)]">
                    Provide non-empty text or a valid URL within {MAX_QR_LENGTH} characters.
                  </p>
                </div>
              )}
            </div>
          </div>
        </ModuleCard>
        <Link
          to="/work/browser-local-qr-studio"
          className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-[var(--color-accent-text)] underline underline-offset-4"
        >
          How the QR generator keeps your input in your browser
        </Link>
      </ToolBand>

      <ToolBand
        index={1}
        note="Choose an output format and compare the file sizes. Use PNG or WebP to keep transparent backgrounds."
      >
        <ImageConverterTool />
      </ToolBand>

      <ToolBand
        index={2}
        note="Start with TXT, Markdown, CSV, JSON, HTML or RTF. PDF export uses plain ASCII text and does not preserve page layouts. Check the result before sharing."
      >
        <DocumentConverterTool />
      </ToolBand>
    </>
  );
};
