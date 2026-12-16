import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Download,
  FileCheck2,
  FileText,
  RotateCcw,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import { Button } from '@/components/system/Button';
import { ModuleCard } from '@/components/system/ModuleCard';

const MAX_FILE_BYTES = 25 * 1024 * 1024;
const DOCUMENT_ACCEPT =
  '.txt,.md,.csv,.json,.html,.htm,.rtf,.pdf,text/plain,text/markdown,text/csv,application/json,text/html,application/rtf,application/pdf';
const OUTPUT_FORMATS = ['pdf', 'txt', 'html'] as const;

type OutputFormat = (typeof OUTPUT_FORMATS)[number];
type SourceKind = 'document' | 'pdf';

interface SourceDocument {
  file: File;
  text: string;
  kind: SourceKind;
}

interface ConversionResult {
  blob: Blob;
  url: string;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function fileExtension(file: File): string {
  return file.name.split('.').pop()?.toLowerCase() ?? '';
}

function isPdf(file: File): boolean {
  return file.type === 'application/pdf' || fileExtension(file) === 'pdf';
}

function decodePdfLiteral(value: string): string {
  let decoded = '';

  for (let index = 0; index < value.length; index += 1) {
    const character = value[index];
    if (character !== '\\') {
      decoded += character;
      continue;
    }

    const next = value[index + 1];
    if (next === undefined) break;
    if (/[0-7]/.test(next)) {
      const octal = value.slice(index + 1).match(/^[0-7]{1,3}/)?.[0] ?? '';
      decoded += String.fromCharCode(parseInt(octal, 8));
      index += octal.length;
      continue;
    }

    const escapedCharacters: Record<string, string> = {
      b: '\b',
      f: '\f',
      n: '\n',
      r: '\r',
      t: '\t',
    };
    decoded += escapedCharacters[next] ?? next;
    index += 1;
  }

  return decoded;
}

function extractPdfText(buffer: ArrayBuffer): string {
  const pdfSource = new TextDecoder('latin1').decode(buffer);
  const textParts: string[] = [];
  const textOperatorPattern =
    /\(((?:\\.|[^\\)])*)\)\s*Tj|\[((?:(?:\(((?:\\.|[^\\)])*)\))|[^\]])*)\]\s*TJ/g;

  for (const match of pdfSource.matchAll(textOperatorPattern)) {
    if (match[1] !== undefined) {
      textParts.push(decodePdfLiteral(match[1]));
      continue;
    }

    const arrayText = match[2] ?? '';
    const arrayParts = [...arrayText.matchAll(/\(((?:\\.|[^\\)])*)\)/g)].map((part) =>
      decodePdfLiteral(part[1])
    );
    if (arrayParts.length > 0) textParts.push(arrayParts.join(''));
  }

  return textParts
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function stripRtfMarkup(value: string): string {
  return value
    .replace(/\\'[0-9a-f]{2}/gi, (match) => String.fromCharCode(parseInt(match.slice(2), 16)))
    .replace(/\\[a-z]+-?\d* ?/gi, '')
    .replace(/[{}]/g, '')
    .replace(/\r?\n/g, '\n')
    .trim();
}

async function readDocument(file: File): Promise<{ text: string; kind: SourceKind }> {
  if (isPdf(file)) {
    const text = extractPdfText(await file.arrayBuffer());
    if (!text) {
      throw new Error(
        'This PDF has no selectable text. Scanned or image-only PDFs are not supported.'
      );
    }
    return { text, kind: 'pdf' };
  }

  const rawText = await file.text();
  const extension = fileExtension(file);

  if (extension === 'json' || file.type === 'application/json') {
    try {
      return { text: JSON.stringify(JSON.parse(rawText), null, 2), kind: 'document' };
    } catch {
      throw new Error('This JSON document is not valid and could not be converted.');
    }
  }

  if (extension === 'html' || extension === 'htm' || file.type === 'text/html') {
    const htmlDocument = new DOMParser().parseFromString(rawText, 'text/html');
    htmlDocument.querySelectorAll('script, style, noscript').forEach((element) => element.remove());
    return {
      text: htmlDocument.body.textContent?.replace(/\s+\n/g, '\n').trim() ?? '',
      kind: 'document',
    };
  }

  if (extension === 'rtf' || file.type === 'application/rtf') {
    return { text: stripRtfMarkup(rawText), kind: 'document' };
  }

  return { text: rawText.trim(), kind: 'document' };
}

function escapeHtml(value: string): string {
  return value.replace(
    /[&<>"']/g,
    (character) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      })[character] ?? character
  );
}

function escapePdfText(value: string): string {
  return Array.from(value)
    .map((character) => {
      const code = character.charCodeAt(0);
      if (code < 32 || code > 126) return '?';
      if (character === '\\' || character === '(' || character === ')') return `\\${character}`;
      return character;
    })
    .join('');
}

function wrapText(value: string, maxCharacters: number): string[] {
  const lines: string[] = [];

  for (const sourceLine of value.replace(/\r\n/g, '\n').split('\n')) {
    if (!sourceLine) {
      lines.push('');
      continue;
    }

    let remaining = sourceLine;
    while (remaining.length > maxCharacters) {
      const splitAt = remaining.lastIndexOf(' ', maxCharacters);
      const lineEnd = splitAt > 0 ? splitAt : maxCharacters;
      lines.push(remaining.slice(0, lineEnd));
      remaining = remaining.slice(splitAt > 0 ? lineEnd + 1 : lineEnd);
    }
    lines.push(remaining);
  }

  return lines.length > 0 ? lines : [''];
}

function createPdfBlob(text: string): Blob {
  const lines = wrapText(text, 92);
  const linesPerPage = 43;
  const pages: string[][] = [];
  for (let index = 0; index < lines.length; index += linesPerPage) {
    pages.push(lines.slice(index, index + linesPerPage));
  }

  const objects: string[] = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  ];
  const pageObjectIds: number[] = [];

  for (const pageLines of pages) {
    const content = [
      'BT',
      '/F1 11 Tf',
      '50 742 Td',
      ...pageLines.flatMap((line) => [`(${escapePdfText(line)}) Tj`, '0 -16 Td']),
      'ET',
    ].join('\n');
    const contentBytes = new TextEncoder().encode(content);
    const contentObjectId = objects.length + 1;
    objects.push(`<< /Length ${contentBytes.length} >>\nstream\n${content}\nendstream`);
    const pageObjectId = objects.length + 1;
    objects.push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R >> >> /Contents ${contentObjectId} 0 R >>`
    );
    pageObjectIds.push(pageObjectId);
  }

  objects[1] = `<< /Type /Pages /Kids [${pageObjectIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageObjectIds.length} >>`;

  let pdf = '%PDF-1.4\n%\xE2\xE3\xCF\xD3\n';
  const offsets: number[] = [0];
  for (let index = 0; index < objects.length; index += 1) {
    offsets.push(new TextEncoder().encode(pdf).length);
    pdf += `${index + 1} 0 obj\n${objects[index]}\nendobj\n`;
  }

  const xrefOffset = new TextEncoder().encode(pdf).length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  pdf += offsets
    .slice(1)
    .map((offset) => `${String(offset).padStart(10, '0')} 00000 n `)
    .join('\n');
  pdf += `\ntrailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return new Blob([pdf], { type: 'application/pdf' });
}

function createOutputBlob(text: string, format: OutputFormat): Blob {
  if (format === 'pdf') return createPdfBlob(text);
  if (format === 'html') {
    const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Converted document</title></head><body><pre>${escapeHtml(text)}</pre></body></html>`;
    return new Blob([html], { type: 'text/html;charset=utf-8' });
  }
  return new Blob([text], { type: 'text/plain;charset=utf-8' });
}

export const DocumentConverterTool: React.FC = () => {
  const [source, setSource] = useState<SourceDocument | null>(null);
  const [result, setResult] = useState<ConversionResult | null>(null);
  const [outputFormat, setOutputFormat] = useState<OutputFormat>('pdf');
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const outputUrlRef = useRef<string | null>(null);

  const revokeOutputUrl = () => {
    if (outputUrlRef.current) {
      URL.revokeObjectURL(outputUrlRef.current);
      outputUrlRef.current = null;
    }
  };

  useEffect(() => () => revokeOutputUrl(), []);

  useEffect(() => {
    if (!source) {
      revokeOutputUrl();
      setResult(null);
      return;
    }

    setIsProcessing(true);
    setError(null);
    revokeOutputUrl();
    const blob = createOutputBlob(source.text, outputFormat);
    const url = URL.createObjectURL(blob);
    outputUrlRef.current = url;
    setResult({ blob, url });
    setIsProcessing(false);
  }, [source, outputFormat]);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setError(null);

    if (file.size > MAX_FILE_BYTES) {
      setError('Documents must be 25 MB or smaller.');
      return;
    }

    try {
      const document = await readDocument(file);
      setOutputFormat(document.kind === 'pdf' ? 'txt' : 'pdf');
      setSource({ file, ...document });
    } catch (loadError) {
      setSource(null);
      setError(loadError instanceof Error ? loadError.message : 'Could not read this document.');
    }
  };

  const handleReset = () => {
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
    link.download = `${baseName}-converted.${outputFormat}`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const availableFormats: OutputFormat[] =
    source?.kind === 'pdf' ? ['txt', 'html'] : [...OUTPUT_FORMATS];

  return (
    <ModuleCard code="Document Studio" status="Client-Side" statusTone="live">
      <div className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--color-badge-active-bd)] bg-[var(--color-badge-active-bg)] text-[var(--color-accent-text)]">
              <FileText className="h-4 w-4" />
            </div>
            <div>
              <h3 className="type-h3 font-bold text-[var(--color-fg)]">
                Document Conversion Studio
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
          id="document-file"
          aria-label="Document file"
          type="file"
          accept={DOCUMENT_ACCEPT}
          className="sr-only"
          onChange={(event) => void handleFile(event.target.files?.[0])}
        />

        <div
          role="button"
          tabIndex={0}
          aria-label="Upload document file"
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
            Drop a PDF or document here
          </p>
          <p className="mt-1 text-xs text-[var(--color-fg-subtle)]">
            TXT, Markdown, CSV, JSON, HTML, RTF, or PDF · maximum 25 MB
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
                Document ready for conversion
              </span>
              <span className="truncate text-xs">{source.file.name}</span>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label
                  htmlFor="document-output-format"
                  className="mb-1.5 block text-xs font-semibold text-[var(--color-fg-muted)]"
                >
                  Document output format
                </label>
                <select
                  id="document-output-format"
                  aria-label="Document output format"
                  value={outputFormat}
                  onChange={(event) => setOutputFormat(event.target.value as OutputFormat)}
                  className="min-h-11 w-full rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-bg)] px-3 text-sm text-[var(--color-fg)] focus:border-[var(--color-accent)] focus:outline-none"
                >
                  {availableFormats.map((format) => (
                    <option key={format} value={format}>
                      {format === 'pdf' ? 'PDF' : format.toUpperCase()}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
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
              </div>
            </div>

            <div>
              <label
                htmlFor="document-preview"
                className="mb-1.5 block text-xs font-semibold text-[var(--color-fg-muted)]"
              >
                Extracted text preview
              </label>
              <textarea
                id="document-preview"
                readOnly
                value={source.text}
                className="min-h-44 w-full resize-y rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-bg)] p-3 text-sm text-[var(--color-fg)] focus:outline-none"
              />
              <p className="mt-1.5 text-xs text-[var(--color-fg-subtle)]">
                Text-based PDFs are supported. Scanned PDFs need OCR and are not processed locally.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Button variant="primary" size="md" onClick={handleDownload} disabled={!result}>
                <Download className="h-4 w-4" /> Download Document
              </Button>
              <Button variant="secondary" size="md" onClick={handleReset}>
                <RotateCcw className="h-4 w-4" /> Upload Another
              </Button>
              <span className="flex items-center gap-1.5 text-xs text-[var(--color-fg-subtle)]">
                <FileCheck2 className="h-3.5 w-3.5" />
                Processing stays 100% in browser memory.
              </span>
            </div>
          </>
        )}
      </div>
    </ModuleCard>
  );
};
