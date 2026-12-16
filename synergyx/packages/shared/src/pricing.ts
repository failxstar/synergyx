import type { EstimatorInput, PricingRules } from './schemas.js';

export const DEFAULT_PRICING_RULES: PricingRules = {
  inrPerUsd: 85,
  websiteTypeBase: {
    landing: { min: 15000, max: 28000 },
    corporate: { min: 30000, max: 60000 },
    saas_app: { min: 75000, max: 160000 },
    ecommerce: { min: 55000, max: 120000 },
    custom_ai: { min: 85000, max: 200000 },
  },
  perAdditionalPage: { min: 1500, max: 3500 },
  designMultiplier: {
    clean_modular: 1,
    custom_interactive: 1.25,
    flagship_3d: 1.5,
  },
  perIntegration: { min: 4000, max: 9000 },
  features: {
    authentication: { min: 8000, max: 16000 },
    adminDashboard: { min: 18000, max: 38000 },
    ecommerce: { min: 22000, max: 48000 },
  },
  aiFunctionality: {
    none: { min: 0, max: 0 },
    assistant: { min: 18000, max: 36000 },
    custom_workflow: { min: 42000, max: 90000 },
  },
  monthlyMaintenance: {
    none: { min: 0, max: 0 },
    monthly_standard: { min: 5000, max: 10000 },
    monthly_priority: { min: 14000, max: 26000 },
  },
};

export interface EstimateBreakdownLine {
  label: string;
  min: number;
  max: number;
}

export interface EstimateResult {
  minTotal: number;
  maxTotal: number;
  monthlyMin: number;
  monthlyMax: number;
  currency: 'INR' | 'USD';
  breakdown: EstimateBreakdownLine[];
  disclaimer: string;
}

const convertValue = (amountInr: number, currency: 'INR' | 'USD', rate: number): number => {
  if (amountInr <= 0) return 0;
  if (currency === 'INR') return Math.round(amountInr / 100) * 100;
  return Math.max(10, Math.round(amountInr / rate / 10) * 10);
};

export function calculateEstimate(
  input: EstimatorInput,
  rules: PricingRules = DEFAULT_PRICING_RULES
): EstimateResult {
  const base = rules.websiteTypeBase[input.websiteType];
  const extraPages = Math.max(0, input.pages - 1);
  const pagesMin = extraPages * rules.perAdditionalPage.min;
  const pagesMax = extraPages * rules.perAdditionalPage.max;

  const designFactor = rules.designMultiplier[input.designComplexity];
  const coreMin = Math.round((base.min + pagesMin) * designFactor);
  const coreMax = Math.round((base.max + pagesMax) * designFactor);

  const lines: EstimateBreakdownLine[] = [
    {
      label: `Core build (${input.websiteType.replace('_', ' ')}, ${input.pages} page${input.pages > 1 ? 's' : ''}, ${input.designComplexity.replace('_', ' ')})`,
      min: coreMin,
      max: coreMax,
    },
  ];

  if (input.integrationsCount > 0) {
    lines.push({
      label: `Third-party integrations (${input.integrationsCount})`,
      min: input.integrationsCount * rules.perIntegration.min,
      max: input.integrationsCount * rules.perIntegration.max,
    });
  }

  if (input.authentication) {
    lines.push({
      label: 'Authentication & role access',
      min: rules.features.authentication.min,
      max: rules.features.authentication.max,
    });
  }

  if (input.adminDashboard) {
    lines.push({
      label: 'Admin dashboard & management views',
      min: rules.features.adminDashboard.min,
      max: rules.features.adminDashboard.max,
    });
  }

  if (input.ecommerce && input.websiteType !== 'ecommerce') {
    lines.push({
      label: 'E-commerce cart & checkout module',
      min: rules.features.ecommerce.min,
      max: rules.features.ecommerce.max,
    });
  }

  if (input.aiFunctionality !== 'none') {
    lines.push({
      label:
        input.aiFunctionality === 'assistant'
          ? 'AI chat assistant integration'
          : 'Custom AI workflow automation',
      min: rules.aiFunctionality[input.aiFunctionality].min,
      max: rules.aiFunctionality[input.aiFunctionality].max,
    });
  }

  const totalMinInr = lines.reduce((sum, item) => sum + item.min, 0);
  const totalMaxInr = lines.reduce((sum, item) => sum + item.max, 0);
  const maint = rules.monthlyMaintenance[input.maintenance];

  return {
    minTotal: convertValue(totalMinInr, input.currency, rules.inrPerUsd),
    maxTotal: convertValue(totalMaxInr, input.currency, rules.inrPerUsd),
    monthlyMin: convertValue(maint.min, input.currency, rules.inrPerUsd),
    monthlyMax: convertValue(maint.max, input.currency, rules.inrPerUsd),
    currency: input.currency,
    breakdown: lines.map((line) => ({
      label: line.label,
      min: convertValue(line.min, input.currency, rules.inrPerUsd),
      max: convertValue(line.max, input.currency, rules.inrPerUsd),
    })),
    disclaimer: 'Indicative estimate, not a binding quotation.',
  };
}
