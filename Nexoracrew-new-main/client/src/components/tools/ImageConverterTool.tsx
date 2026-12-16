import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Download,
  FileImage,
  Image as ImageIcon,
  Maximize2,
  RotateCcw,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import { Button } from '@/components/system/Button';
import { ModuleCard } from '@/components/system/ModuleCard';

const MAX_FILE_BYTES = 25 * 1024 * 1024;
const SUPPORTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
const OUTPUT_FORMATS = ['webp', 'jpeg', 'png'] as const;

type OutputFormat = (typeof OUTPUT_FORMATS)[number];

interface LoadedImage {
  file: File;
  url: string;
  image: HTMLImageElement;
}

interface ConversionResult {
  blob: Blob;
  url: string;
  width: number;
  height: number;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function outputMimeType(format: OutputFormat): string {
  return format === 'jpeg' ? 'image/jpeg' : `image/${format}`;
}

function outputExtension(format: OutputFormat): string {
  return format === 'jpeg' ? 'jpg' : format;
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new window.Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('This file could not be decoded as an image.'));
    image.src = url;
  });
}

export const ImageConverterTool: React.FC = () => {
  const [source, setSource] = useState<LoadedImage | null>(null);
  const [result, setResult] = useState<ConversionResult | null>(null);
  const [outputFormat, setOutputFormat] = useState<OutputFormat>('webp');
  const [quality, setQuality] = useState(80);
  const [resizeEnabled, setResizeEnabled] = useState(false);
  const [maxWidth, setMaxWidth] = useState('');
  const [maxHeight, setMaxHeight] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const sourceUrlRef = useRef<string | null>(null);
  const outputUrlRef = useRef<string | null>(null);

  const revokeSourceUrl = () => {
    if (sourceUrlRef.current) {
      URL.revokeObjectURL(sourceUrlRef.current);
      sourceUrlRef.current = null;
    }
  };

  const revokeOutputUrl = () => {
    if (outputUrlRef.current) {
      URL.revokeObjectURL(outputUrlRef.current);
      outputUrlRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      revokeSourceUrl();
      revokeOutputUrl();
    };
  }, []);

  useEffect(() => {
    if (outputFormat !== 'png') return;
    setQuality(100);
  }, [outputFormat]);

  useEffect(() => {
    if (!source) {
      setResult(null);
      return;
    }

    let cancelled = false;
    setIsProcessing(true);
    setError(null);
    revokeOutputUrl();
    setResult(null);

    const sourceWidth = source.image.naturalWidth || source.image.width;
    const sourceHeight = source.image.naturalHeight || source.image.height;
    const requestedWidth = resizeEnabled ? Number(maxWidth) : 0;
    const requestedHeight = resizeEnabled ? Number(maxHeight) : 0;
    const widthLimit = requestedWidth > 0 ? requestedWidth : Number.POSITIVE_INFINITY;
    const heightLimit = requestedHeight > 0 ? requestedHeight : Number.POSITIVE_INFINITY;
    const scale = Math.min(1, widthLimit / sourceWidth, heightLimit / sourceHeight);
    const width = Math.max(1, Math.round(sourceWidth * scale));
    const height = Math.max(1, Math.round(sourceHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');

    if (!context) {
      setError('Your browser could not create a canvas for this conversion.');
      setIsProcessing(false);
      return;
    }

    context.drawImage(source.image, 0, 0, width, height);
    canvas.toBlob(
      (blob) => {
        if (cancelled) return;
        if (!blob) {
          setError('This browser could not export the converted image.');
          setIsProcessing(false);
          return;
        }

        const url = URL.createObjectURL(blob);
        outputUrlRef.current = url;
        setResult({ blob, url, width, height });
        setIsProcessing(false);
      },
      outputMimeType(outputFormat),
      outputFormat === 'png' ? undefined : quality / 100
    );

    return () => {
      cancelled = true;
    };
  }, [source, outputFormat, quality, resizeEnabled, maxWidth, maxHeight]);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setError(null);

    if (!SUPPORTED_TYPES.includes(file.type as (typeof SUPPORTED_TYPES)[number])) {
      setError('Choose a JPEG, PNG, or WebP image.');
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setError('Images must be 25 MB or smaller.');
      return;
    }

    const url = URL.createObjectURL(file);
    try {
      const image = await loadImage(url);
      revokeSourceUrl();
      sourceUrlRef.current = url;
      setSource({ file, url, image });
    } catch (loadError) {
      URL.revokeObjectURL(url);
      setError(loadError instanceof Error ? loadError.message : 'Could not read this image.');
    }
  };

  const handleReset = () => {
    revokeSourceUrl();
    revokeOutputUrl();
    setSource(null);
    setResult(null);
    setError(null);
    setIsDragging(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDownload = () => {
    if (!result || !source) return;
    const baseName = source.file.name.replace(/\.[^/.]+$/, '');
    const link = document.createElement('a');
    link.href = result.url;
    link.download = `${baseName}-compressed.${outputExtension(outputFormat)}`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const savedPercentage =
    source && result ? ((source.file.size - result.blob.size) / source.file.size) * 100 : 0;
  const savedLabel =
    savedPercentage >= 0
      ? `${savedPercentage.toFixed(1)}% saved`
      : `${Math.abs(savedPercentage).toFixed(1)}% larger`;

  return (
    <ModuleCard code="Image Studio" status="Client-Side" statusTone="live">
      <div className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--color-badge-active-bd)] bg-[var(--color-badge-active-bg)] text-[var(--color-accent-text)]">
              <FileImage className="h-4 w-4" />
            </div>
            <div>
              <h3 className="type-h3 font-bold text-[var(--color-fg)]">
                Image Compressor &amp; Converter
              </h3>
              <p className="text-xs text-[var(--color-fg-subtle)]">
                Convert privately in your browser—nothing is uploaded.
              </p>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={handleReset} disabled={!source && !error}>
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </Button>
        </div>

        <input
          ref={fileInputRef}
          id="image-file"
          aria-label="Image file"
          type="file"
          accept={SUPPORTED_TYPES.join(',')}
          className="sr-only"
          onChange={(event) => void handleFile(event.target.files?.[0])}
        />

        <div
          role="button"
          tabIndex={0}
          aria-label="Upload image file"
          onClick={() => fileInputRef.current?.click()}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault();
              fileInputRef.current?.click();
            }
          }}
          onDragEnter={(event) => {
            event.preventDefault();
            setIsDragging(true);
          }}
          onDragOver={(event) => event.preventDefault()}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setIsDragging(false);
            void handleFile(event.dataTransfer.files[0]);
          }}
          className={`flex min-h-40 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-8 text-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)] ${
            isDragging
              ? 'border-[var(--color-accent)] bg-[var(--color-badge-active-bg)]'
              : 'border-[var(--color-border-strong)] bg-[var(--color-bg)] hover:border-[var(--color-accent)]'
          }`}
        >
          <Upload className="mb-3 h-7 w-7 text-[var(--color-accent-text)]" />
          <p className="text-sm font-semibold text-[var(--color-fg)]">
            Drop a JPEG, PNG, or WebP here
          </p>
          <p className="mt-1 text-xs text-[var(--color-fg-subtle)]">
            or click to choose a file · maximum 25 MB
          </p>
        </div>

        {error && (
          <p
            role="alert"
            className="flex items-center gap-2 rounded-xl border border-[var(--color-badge-err-bd)] bg-[var(--color-badge-err-bg)] px-3.5 py-3 text-sm text-[var(--color-accent-warm)]"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            {error}
          </p>
        )}

        {source && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--color-badge-live-bd)] bg-[var(--color-badge-live-bg)] px-3.5 py-3 text-sm text-[var(--color-badge-live-fg)]">
              <span className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4" />
                Image ready for conversion
              </span>
              <span className="truncate text-xs">{source.file.name}</span>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <label
                  htmlFor="image-output-format"
                  className="mb-1.5 block text-xs font-semibold text-[var(--color-fg-muted)]"
                >
                  Output format
                </label>
                <select
                  id="image-output-format"
                  value={outputFormat}
                  onChange={(event) => setOutputFormat(event.target.value as OutputFormat)}
                  className="min-h-11 w-full rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-bg)] px-3 text-sm text-[var(--color-fg)] focus:border-[var(--color-accent)] focus:outline-none"
                >
                  {OUTPUT_FORMATS.map((format) => (
                    <option key={format} value={format}>
                      {format === 'jpeg' ? 'JPEG' : format.toUpperCase()}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="image-quality"
                  className="mb-1.5 flex justify-between text-xs font-semibold text-[var(--color-fg-muted)]"
                >
                  <span>Quality</span>
                  <span>{outputFormat === 'png' ? 'Lossless' : `${quality}%`}</span>
                </label>
                <input
                  id="image-quality"
                  type="range"
                  min="10"
                  max="100"
                  value={quality}
                  disabled={outputFormat === 'png'}
                  onChange={(event) => setQuality(Number(event.target.value))}
                  className="mt-2 w-full accent-[var(--color-accent)] disabled:opacity-50"
                  aria-describedby="image-quality-note"
                />
                <p id="image-quality-note" className="mt-1 text-xs text-[var(--color-fg-subtle)]">
                  {outputFormat === 'png'
                    ? 'PNG exports are lossless; quality is not applied.'
                    : 'Higher quality preserves more detail and creates a larger file.'}
                </p>
              </div>

              <div>
                <label className="flex min-h-11 items-center gap-2 text-sm font-semibold text-[var(--color-fg)]">
                  <input
                    type="checkbox"
                    checked={resizeEnabled}
                    onChange={(event) => setResizeEnabled(event.target.checked)}
                    className="h-4 w-4 accent-[var(--color-accent)]"
                  />
                  <Maximize2 className="h-4 w-4 text-[var(--color-accent-text)]" />
                  Limit dimensions
                </label>
                <p className="text-xs text-[var(--color-fg-subtle)]">
                  Aspect ratio is maintained automatically.
                </p>
              </div>
            </div>

            {resizeEnabled && (
              <div className="grid gap-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="image-max-width"
                    className="mb-1.5 block text-xs font-semibold text-[var(--color-fg-muted)]"
                  >
                    Max width (px)
                  </label>
                  <input
                    id="image-max-width"
                    type="number"
                    min="1"
                    max="10000"
                    inputMode="numeric"
                    value={maxWidth}
                    onChange={(event) => setMaxWidth(event.target.value)}
                    placeholder="e.g. 1920"
                    className="min-h-11 w-full rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-fg)] focus:border-[var(--color-accent)] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="image-max-height"
                    className="mb-1.5 block text-xs font-semibold text-[var(--color-fg-muted)]"
                  >
                    Max height (px)
                  </label>
                  <input
                    id="image-max-height"
                    type="number"
                    min="1"
                    max="10000"
                    inputMode="numeric"
                    value={maxHeight}
                    onChange={(event) => setMaxHeight(event.target.value)}
                    placeholder="e.g. 1080"
                    className="min-h-11 w-full rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-fg)] focus:border-[var(--color-accent)] focus:outline-none"
                  />
                </div>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-3">
                <p className="text-xs text-[var(--color-fg-subtle)]">Original size</p>
                <p className="mt-1 text-base font-bold text-[var(--color-fg)]">
                  {formatBytes(source.file.size)}
                </p>
              </div>
              <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-3">
                <p className="text-xs text-[var(--color-fg-subtle)]">Converted size</p>
                <p className="mt-1 text-base font-bold text-[var(--color-fg)]">
                  {result ? formatBytes(result.blob.size) : isProcessing ? 'Processing…' : '—'}
                </p>
              </div>
              <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-3">
                <p className="text-xs text-[var(--color-fg-subtle)]">Size change</p>
                <p className="mt-1 text-base font-bold text-[var(--color-accent-text)]">
                  {result ? savedLabel : '—'}
                </p>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4">
                <p className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-[var(--color-fg-subtle)]">
                  <ImageIcon className="h-4 w-4" /> Original
                </p>
                <img
                  src={source.url}
                  alt={`Original preview of ${source.file.name}`}
                  className="mx-auto max-h-72 w-full rounded-xl object-contain"
                />
              </div>
              <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-bg)] p-4">
                <p className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-[var(--color-fg-subtle)]">
                  <FileImage className="h-4 w-4" /> Converted
                </p>
                {result ? (
                  <img
                    src={result.url}
                    alt={`Converted ${outputFormat.toUpperCase()} preview of ${source.file.name}`}
                    className="mx-auto max-h-72 w-full rounded-xl object-contain"
                  />
                ) : (
                  <div className="flex min-h-40 items-center justify-center text-sm text-[var(--color-fg-subtle)]">
                    Preparing preview…
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Button variant="primary" size="md" onClick={handleDownload} disabled={!result}>
                <Download className="h-4 w-4" /> Download Image
              </Button>
              <Button variant="secondary" size="md" onClick={handleReset}>
                <RotateCcw className="h-4 w-4" /> Upload Another
              </Button>
              <span className="text-xs text-[var(--color-fg-subtle)]">
                Processing stays 100% in browser memory.
              </span>
            </div>
          </>
        )}
      </div>
    </ModuleCard>
  );
};
