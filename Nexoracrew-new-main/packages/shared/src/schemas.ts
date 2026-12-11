import { z } from 'zod';

export const BUDGET_BANDS = [
  'Under ₹25,000 / $300',
  '₹25,000 – ₹75,000 / $300–$900',
  '₹75,000 – ₹2,00,000 / $900–$2,400',
  '₹2,00,000+ / $2,400+ (Enterprise)',
  'Not sure yet',
] as const;

export const TIMELINES = [
  'Immediate (< 2 weeks)',
  '1 – 2 months',
  '2 – 4 months',
  'Flexible / Exploratory',
] as const;

export const CONTACT_METHODS = ['Email', 'Phone', 'WhatsApp'] as const;

export const ENQUIRY_STATUSES = ['new', 'reviewing', 'quoted', 'accepted', 'archived'] as const;

export const APPLICATION_STATUSES = [
  'received',
  'shortlisted',
  'interviewing',
  'accepted',
  'declined',
] as const;

export const ENQUIRY_SOURCES = ['contact_form', 'estimator', 'ai_consultant'] as const;

export const EstimateBreakdownItemSchema = z.object({
  label: z.string().min(1).max(120),
  min: z.number().nonnegative(),
  max: z.number().nonnegative(),
});

export const EstimateSnapshotSchema = z.object({
  minTotal: z.number().nonnegative(),
  maxTotal: z.number().nonnegative(),
  monthlyMin: z.number().nonnegative().default(0),
  monthlyMax: z.number().nonnegative().default(0),
  currency: z.enum(['INR', 'USD']),
  summary: z.string().min(1).max(500),
  breakdown: z.array(EstimateBreakdownItemSchema).max(20),
});

export const EnquirySchema = z.object({
  fullName: z
    .string({ error: 'Full name is required' })
    .trim()
    .min(2, { error: 'Full name must be at least 2 characters' })
    .max(100, { error: 'Full name must be under 100 characters' }),
  email: z.email({
    error: (issue) =>
      issue.input === undefined || issue.input === ''
        ? 'Email address is required'
        : 'Enter a valid email address',
  }),
  phone: z
    .string()
    .trim()
    .max(30, { error: 'Phone number must be under 30 characters' })
    .optional()
    .or(z.literal('')),
  company: z
    .string()
    .trim()
    .max(120, { error: 'Company name must be under 120 characters' })
    .optional()
    .or(z.literal('')),
  service: z
    .string({ error: 'Please select a service' })
    .trim()
    .min(2, { error: 'Please select a service' })
    .max(120),
  budgetBand: z.enum(BUDGET_BANDS, {
    error: 'Please select an indicative budget band',
  }),
  timeline: z.enum(TIMELINES, {
    error: 'Please select a target timeline',
  }),
  projectDescription: z
    .string({ error: 'Project description is required' })
    .trim()
    .min(10, { error: 'Please provide at least 10 characters describing your goals' })
    .max(4000, { error: 'Description must be under 4000 characters' }),
  preferredContact: z.enum(CONTACT_METHODS, {
    error: 'Please choose a preferred contact method',
  }),
  honeypot: z.string().max(0, { error: 'Invalid submission' }).optional().default(''),
  turnstileToken: z.string().max(2048).optional().default(''),
  estimateSnapshot: EstimateSnapshotSchema.optional(),
  source: z.enum(ENQUIRY_SOURCES).optional().default('contact_form'),
});

export type EnquiryInput = z.infer<typeof EnquirySchema>;

export const EstimatorInputSchema = z.object({
  websiteType: z.enum(['landing', 'corporate', 'saas_app', 'ecommerce', 'custom_ai']),
  pages: z.number().int().min(1).max(100),
  designComplexity: z.enum(['clean_modular', 'custom_interactive', 'flagship_3d']),
  integrationsCount: z.number().int().min(0).max(20),
  authentication: z.boolean(),
  adminDashboard: z.boolean(),
  ecommerce: z.boolean(),
  aiFunctionality: z.enum(['none', 'assistant', 'custom_workflow']),
  maintenance: z.enum(['none', 'monthly_standard', 'monthly_priority']),
  currency: z.enum(['INR', 'USD']).default('INR'),
});

export type EstimatorInput = z.infer<typeof EstimatorInputSchema>;

const RangeSchema = z.object({
  min: z.number().nonnegative(),
  max: z.number().nonnegative(),
});

export const PricingRulesSchema = z.object({
  inrPerUsd: z.number().positive(),
  websiteTypeBase: z.object({
    landing: RangeSchema,
    corporate: RangeSchema,
    saas_app: RangeSchema,
    ecommerce: RangeSchema,
    custom_ai: RangeSchema,
  }),
  perAdditionalPage: RangeSchema,
  designMultiplier: z.object({
    clean_modular: z.number().positive(),
    custom_interactive: z.number().positive(),
    flagship_3d: z.number().positive(),
  }),
  perIntegration: RangeSchema,
  features: z.object({
    authentication: RangeSchema,
    adminDashboard: RangeSchema,
    ecommerce: RangeSchema,
  }),
  aiFunctionality: z.object({
    none: RangeSchema,
    assistant: RangeSchema,
    custom_workflow: RangeSchema,
  }),
  monthlyMaintenance: z.object({
    none: RangeSchema,
    monthly_standard: RangeSchema,
    monthly_priority: RangeSchema,
  }),
});

export type PricingRules = z.infer<typeof PricingRulesSchema>;

export const AiProjectBriefSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.email(),
  businessType: z.string().trim().min(2).max(120),
  goal: z.string().trim().min(5).max(1000),
  recommendedService: z.string().trim().min(2).max(120),
  budgetBand: z.enum(BUDGET_BANDS),
  timeline: z.enum(TIMELINES),
  summary: z.string().trim().min(10).max(2000),
});

export type AiProjectBrief = z.infer<typeof AiProjectBriefSchema>;

export const AiChatMessageSchema = z.object({
  role: z.enum(['user', 'model']),
  text: z.string().trim().min(1).max(3000),
});

export const AiChatRequestSchema = z.object({
  message: z
    .string({ error: 'Message is required' })
    .trim()
    .min(1, { error: 'Message cannot be empty' })
    .max(1500, { error: 'Message must be 1500 characters or fewer' }),
  sessionId: z.string().trim().min(4).max(100).optional(),
  history: z.array(AiChatMessageSchema).max(24).optional().default([]),
});

export type AiChatRequest = z.infer<typeof AiChatRequestSchema>;

export const CareerApplicationSchema = z.object({
  fullName: z
    .string({ error: 'Full name is required' })
    .trim()
    .min(2, { error: 'Full name must be at least 2 characters' })
    .max(100),
  email: z.email({
    error: (issue) =>
      issue.input === undefined || issue.input === ''
        ? 'Email is required'
        : 'Enter a valid email address',
  }),
  phone: z
    .string({ error: 'Phone number is required' })
    .trim()
    .min(7, { error: 'Enter a valid phone number' })
    .max(30),
  roleSlug: z.string().trim().min(2).max(100),
  roleTitle: z.string().trim().min(2).max(120),
  portfolioUrl: z
    .union([z.literal(''), z.url({ error: 'Enter a valid URL starting with https:// or http://' })])
    .optional()
    .default(''),
  coverNote: z
    .string({ error: 'Cover note is required' })
    .trim()
    .min(20, { error: 'Please write at least 20 characters about your fit' })
    .max(3000),
  honeypot: z.string().max(0).optional().default(''),
  turnstileToken: z.string().max(2048).optional().default(''),
});

export type CareerApplicationInput = z.infer<typeof CareerApplicationSchema>;

export const EventRegistrationSchema = z.object({
  eventId: z.string().trim().min(2).max(100),
  fullName: z.string().trim().min(2, { error: 'Name is required' }).max(100),
  email: z.email({ error: 'Enter a valid email address' }),
  organization: z.string().trim().max(150).optional().default(''),
  role: z.string().trim().max(100).optional().default(''),
  honeypot: z.string().max(0).optional().default(''),
  turnstileToken: z.string().max(2048).optional().default(''),
});

export type EventRegistrationInput = z.infer<typeof EventRegistrationSchema>;

export const AdminLoginSchema = z.object({
  email: z.email({ error: 'Valid email is required' }),
  password: z.string().min(8, { error: 'Password must be at least 8 characters' }).max(128),
});

export type AdminLoginInput = z.infer<typeof AdminLoginSchema>;

export const EnquiryAdminUpdateSchema = z.object({
  status: z.enum(ENQUIRY_STATUSES),
  notes: z.string().max(4000).optional(),
});

export const ApplicationAdminUpdateSchema = z.object({
  status: z.enum(APPLICATION_STATUSES),
  notes: z.string().max(4000).optional(),
});

export function formatZodFieldErrors(error: z.ZodError): Record<string, string> {
  const flattened = z.flattenError(error);
  const fieldErrors: Record<string, string> = {};
  for (const [key, messages] of Object.entries(flattened.fieldErrors)) {
    if (Array.isArray(messages) && messages.length > 0 && typeof messages[0] === 'string') {
      fieldErrors[key] = messages[0];
    }
  }
  return fieldErrors;
}
