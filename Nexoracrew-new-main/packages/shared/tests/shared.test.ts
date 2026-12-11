import { describe, expect, it } from 'vitest';
import {
  analyzePasswordStrength,
  auditSeoHtml,
  BUDGET_BANDS,
  calculateEstimate,
  DEFAULT_PRICING_RULES,
  EnquirySchema,
  formatAndValidateJson,
  TIMELINES,
} from '../src/index.js';

describe('EnquirySchema validation', () => {
  it('accepts a complete valid enquiry payload', () => {
    const res = EnquirySchema.safeParse({
      fullName: 'Aarav Kumar',
      email: 'aarav@example.com',
      phone: '+91 9876543210',
      company: 'Acme Labs',
      service: 'Web & Mobile Development',
      budgetBand: BUDGET_BANDS[1],
      timeline: TIMELINES[1],
      projectDescription: 'Need a modern customer portal with role-based access and analytics.',
      preferredContact: 'Email',
      honeypot: '',
    });

    expect(res.success).toBe(true);
  });

  it('rejects honeypot-filled spam and invalid fields', () => {
    const res = EnquirySchema.safeParse({
      fullName: 'A',
      email: 'bad-email',
      service: '',
      budgetBand: 'Invalid',
      timeline: 'Invalid',
      projectDescription: 'short',
      preferredContact: 'Email',
      honeypot: 'bot-filled',
    });

    expect(res.success).toBe(false);
  });
});

describe('calculateEstimate pricing calculator', () => {
  it('computes itemized INR estimate with indicative disclaimer', () => {
    const result = calculateEstimate(
      {
        websiteType: 'saas_app',
        pages: 10,
        designComplexity: 'custom_interactive',
        integrationsCount: 2,
        authentication: true,
        adminDashboard: true,
        ecommerce: false,
        aiFunctionality: 'assistant',
        maintenance: 'monthly_standard',
        currency: 'INR',
      },
      DEFAULT_PRICING_RULES
    );

    expect(result.currency).toBe('INR');
    expect(result.minTotal).toBeGreaterThan(100000);
    expect(result.maxTotal).toBeGreaterThan(result.minTotal);
    expect(result.monthlyMin).toBeGreaterThan(0);
    expect(result.breakdown.length).toBe(5);
    expect(result.disclaimer).toBe('Indicative estimate, not a binding quotation.');
  });

  it('converts ranges cleanly to USD', () => {
    const result = calculateEstimate({
      websiteType: 'landing',
      pages: 1,
      designComplexity: 'clean_modular',
      integrationsCount: 0,
      authentication: false,
      adminDashboard: false,
      ecommerce: false,
      aiFunctionality: 'none',
      maintenance: 'none',
      currency: 'USD',
    });

    expect(result.currency).toBe('USD');
    expect(result.minTotal).toBeGreaterThan(100);
    expect(result.monthlyMax).toBe(0);
  });
});

describe('analyzePasswordStrength', () => {
  it('flags common and short passwords as weak/critical', () => {
    const weak = analyzePasswordStrength('password');
    expect(weak.score).toBeLessThan(25);
    expect(weak.checks.noCommonPattern).toBe(false);
  });

  it('rates long mixed-charset passwords as Very Strong', () => {
    const strong = analyzePasswordStrength('N3x0r@Crew#Studio!2026');
    expect(strong.score).toBeGreaterThanOrEqual(85);
    expect(strong.rating).toBe('Very Strong');
    expect(strong.entropyBits).toBeGreaterThan(100);
  });
});

describe('formatAndValidateJson', () => {
  it('formats and minifies valid JSON with stats', () => {
    const pretty = formatAndValidateJson('{"a":1,"b":{"c":true}}', 2);
    expect(pretty.valid).toBe(true);
    expect(pretty.stats?.keyCount).toBe(3);

    const mini = formatAndValidateJson('{\n "a": 1 \n}', 'minify');
    expect(mini.valid).toBe(true);
    expect(mini.formatted).toBe('{"a":1}');
  });

  it('returns line and column info on malformed JSON', () => {
    const bad = formatAndValidateJson('{\n  "a": 1,\n  "b": \n}');
    expect(bad.valid).toBe(false);
    expect(bad.error).toBeTruthy();
    expect(bad.line).toBeGreaterThanOrEqual(1);
  });
});

describe('auditSeoHtml', () => {
  it('scores complete metadata and single H1 at 100%', () => {
    const html = `<!doctype html><html><head>
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <title>NexoraCrew Engineering Studio</title>
      <meta name="description" content="An independent digital innovation studio engineering modern web platforms and AI systems.">
      <link rel="canonical" href="https://nexoracrew.example.com/">
      <meta property="og:title" content="NexoraCrew">
      <meta property="og:description" content="Studio">
    </head><body><h1>Main Heading</h1><img src="/a.webp" alt="Diagram"></body></html>`;

    const audit = auditSeoHtml(html);
    expect(audit.score).toBe(100);
  });

  it('detects missing description, duplicate H1, and missing img alt', () => {
    const audit = auditSeoHtml('<html><body><h1>One</h1><h1>Two</h1><img src="x.png"></body></html>');
    expect(audit.score).toBeLessThan(50);
  });
});
