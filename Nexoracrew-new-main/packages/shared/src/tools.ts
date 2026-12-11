export interface PasswordCheckResult {
  score: number;
  rating: 'Critical' | 'Weak' | 'Fair' | 'Strong' | 'Very Strong';
  entropyBits: number;
  checks: {
    minLength: boolean;
    hasLowercase: boolean;
    hasUppercase: boolean;
    hasNumber: boolean;
    hasSymbol: boolean;
    noCommonPattern: boolean;
  };
  feedback: string[];
}

const COMMON_PASSWORDS = new Set([
  'password',
  '123456',
  '12345678',
  'qwerty',
  'admin123',
  'letmein',
  'welcome',
  'nexoracrew',
  'iloveyou',
]);

export function analyzePasswordStrength(password: string): PasswordCheckResult {
  const hasLowercase = /[a-z]/.test(password);
  const hasUppercase = /[A-Z]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasSymbol = /[^A-Za-z0-9]/.test(password);
  const minLength = password.length >= 12;

  const lowered = password.toLowerCase();
  const hasSequential = /(?:0123|1234|2345|3456|4567|5678|6789|abcd|qwerty|asdf)/.test(lowered);
  const hasRepeated = /(.)\1{3,}/.test(password);
  const isCommon = COMMON_PASSWORDS.has(lowered);
  const noCommonPattern = password.length > 0 && !isCommon && !hasSequential && !hasRepeated;

  let charsetSize = 0;
  if (hasLowercase) charsetSize += 26;
  if (hasUppercase) charsetSize += 26;
  if (hasNumber) charsetSize += 10;
  if (hasSymbol) charsetSize += 32;

  const entropyBits =
    password.length === 0 || charsetSize === 0
      ? 0
      : Math.round(password.length * Math.log2(charsetSize));

  let score = 0;
  if (password.length >= 8) score += 20;
  if (password.length >= 12) score += 20;
  if (password.length >= 16) score += 10;
  if (hasLowercase) score += 10;
  if (hasUppercase) score += 10;
  if (hasNumber) score += 10;
  if (hasSymbol) score += 15;
  if (noCommonPattern) score += 5;

  if (isCommon) score = Math.min(score, 15);
  if (hasSequential || hasRepeated) score = Math.max(0, score - 20);
  score = Math.min(100, Math.max(0, score));

  let rating: PasswordCheckResult['rating'] = 'Critical';
  if (score >= 85) rating = 'Very Strong';
  else if (score >= 65) rating = 'Strong';
  else if (score >= 45) rating = 'Fair';
  else if (score >= 25) rating = 'Weak';

  const feedback: string[] = [];
  if (!minLength) feedback.push('Use at least 12 characters (16+ recommended for admin accounts).');
  if (!hasUppercase) feedback.push('Add uppercase letters.');
  if (!hasLowercase) feedback.push('Add lowercase letters.');
  if (!hasNumber) feedback.push('Include numbers.');
  if (!hasSymbol) feedback.push('Include special characters (e.g. !@#$%).');
  if (!noCommonPattern && password.length > 0) {
    feedback.push('Avoid common words, keyboard sequences, or repeated characters.');
  }

  return {
    score,
    rating,
    entropyBits,
    checks: {
      minLength,
      hasLowercase,
      hasUppercase,
      hasNumber,
      hasSymbol,
      noCommonPattern,
    },
    feedback,
  };
}

export interface JsonValidationResult {
  valid: boolean;
  formatted?: string;
  error?: string;
  line?: number;
  column?: number;
  stats?: {
    bytes: number;
    topLevelType: string;
    keyCount: number;
  };
}

const countJsonKeys = (value: unknown): number => {
  if (Array.isArray(value)) {
    return value.reduce<number>((acc, item) => acc + countJsonKeys(item), 0);
  }
  if (value && typeof value === 'object') {
    const entries = Object.values(value as Record<string, unknown>);
    return entries.length + entries.reduce<number>((acc, v) => acc + countJsonKeys(v), 0);
  }
  return 0;
};

export function formatAndValidateJson(
  raw: string,
  mode: 2 | 4 | 'minify' = 2
): JsonValidationResult {
  if (!raw.trim()) {
    return { valid: false, error: 'Input is empty.', line: 1, column: 1 };
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    const formatted =
      mode === 'minify' ? JSON.stringify(parsed) : JSON.stringify(parsed, null, mode);
    const topLevelType = Array.isArray(parsed) ? 'array' : parsed === null ? 'null' : typeof parsed;

    return {
      valid: true,
      formatted,
      stats: {
        bytes: new TextEncoder().encode(formatted).length,
        topLevelType,
        keyCount: countJsonKeys(parsed),
      },
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Invalid JSON';
    let line: number | undefined;
    let column: number | undefined;

    const lineColMatch = /line\s+(\d+)\s+column\s+(\d+)/i.exec(message);
    if (lineColMatch) {
      line = Number(lineColMatch[1]);
      column = Number(lineColMatch[2]);
    } else {
      const posMatch = /position\s+(\d+)/i.exec(message);
      if (posMatch) {
        const pos = Math.min(Number(posMatch[1]), raw.length);
        const prefix = raw.slice(0, pos);
        const lines = prefix.split('\n');
        line = lines.length;
        column = (lines[lines.length - 1]?.length ?? 0) + 1;
      } else {
        // V8 (Node 20+) may omit position; find the earliest failing line via binary search on JSON.parse prefixes or line scan
        const lines = raw.split('\n');
        let failingLine = lines.length;
        for (let i = 1; i <= lines.length; i += 1) {
          const slice = lines.slice(0, i).join('\n');
          try {
            JSON.parse(slice);
          } catch (lineErr) {
            const lm = lineErr instanceof Error ? lineErr.message : '';
            if (!/Unexpected end of JSON input/i.test(lm)) {
              failingLine = i;
              break;
            }
          }
        }
        line = failingLine;
        column = Math.max(1, (lines[failingLine - 1]?.search(/\S|$/) ?? 0) + 1);
      }
    }

    return {
      valid: false,
      error: message,
      line,
      column,
    };
  }
}

export interface SeoAuditItem {
  id: string;
  label: string;
  passed: boolean;
  detail: string;
}

export interface SeoHtmlAuditResult {
  score: number;
  items: SeoAuditItem[];
}

export function auditSeoHtml(html: string): SeoHtmlAuditResult {
  const titleMatch = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html);
  const title = titleMatch?.[1]?.trim() ?? '';

  const metaDescMatch =
    /<meta[^>]+name=["']description["'][^>]*content=["']([^"']*)["'][^>]*>/i.exec(html) ||
    /<meta[^>]+content=["']([^"']*)["'][^>]*name=["']description["'][^>]*>/i.exec(html);
  const description = metaDescMatch?.[1]?.trim() ?? '';

  const canonicalMatch = /<link[^>]+rel=["']canonical["'][^>]*href=["']([^"']+)["'][^>]*>/i.exec(
    html
  );
  const ogTitle = /<meta[^>]+property=["']og:title["'][^>]*>/i.test(html);
  const ogDesc = /<meta[^>]+property=["']og:description["'][^>]*>/i.test(html);
  const viewport = /<meta[^>]+name=["']viewport["'][^>]*>/i.test(html);
  const h1Count = (html.match(/<h1[\s>]/gi) ?? []).length;

  const imgTags = html.match(/<img\b[^>]*>/gi) ?? [];
  const imgsMissingAlt = imgTags.filter((tag) => !/\balt=["'][^"']+["']/i.test(tag)).length;

  const items: SeoAuditItem[] = [
    {
      id: 'title',
      label: 'Document <title> (10–65 chars)',
      passed: title.length >= 10 && title.length <= 65,
      detail: title ? `Found "${title}" (${title.length} chars)` : 'Missing <title> tag',
    },
    {
      id: 'description',
      label: 'Meta description (50–160 chars)',
      passed: description.length >= 50 && description.length <= 160,
      detail: description
        ? `Found ${description.length} characters`
        : 'Missing <meta name="description">',
    },
    {
      id: 'canonical',
      label: 'Canonical <link>',
      passed: Boolean(canonicalMatch?.[1]),
      detail: canonicalMatch?.[1] ? `Found ${canonicalMatch[1]}` : 'Missing canonical URL',
    },
    {
      id: 'viewport',
      label: 'Mobile viewport meta',
      passed: viewport,
      detail: viewport ? 'Viewport meta present' : 'Missing <meta name="viewport">',
    },
    {
      id: 'opengraph',
      label: 'Open Graph tags (og:title & og:description)',
      passed: ogTitle && ogDesc,
      detail: ogTitle && ogDesc ? 'Both og:title and og:description present' : 'Missing OG tags',
    },
    {
      id: 'h1',
      label: 'Single primary <h1> heading',
      passed: h1Count === 1,
      detail: `Found ${h1Count} <h1> element(s)`,
    },
    {
      id: 'images',
      label: 'Descriptive alt text on <img> elements',
      passed: imgsMissingAlt === 0,
      detail:
        imgTags.length === 0
          ? 'No <img> elements in pasted snippet'
          : `${imgTags.length - imgsMissingAlt}/${imgTags.length} images have non-empty alt attributes`,
    },
  ];

  const passedCount = items.filter((item) => item.passed).length;
  const score = Math.round((passedCount / items.length) * 100);

  return { score, items };
}
