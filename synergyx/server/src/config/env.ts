import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { z } from 'zod';

const currentDir = (() => {
  try {
    return typeof import.meta?.url === 'string'
      ? path.dirname(fileURLToPath(import.meta.url))
      : process.cwd();
  } catch {
    return process.cwd();
  }
})();

const rootDir = path.resolve(currentDir, '..', '..', '..');
dotenv.config({ path: path.join(rootDir, '.env.local') });
dotenv.config({ path: path.join(rootDir, '.env') });

const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(5000),
  MONGODB_URI: z.string().optional().default(''),
  USE_IN_MEMORY_DB: z
    .enum(['true', 'false', ''])
    .optional()
    .default('')
    .transform((v) => v === 'true'),
  CORS_SITE_ORIGIN: z.union([z.literal(''), z.url({ protocol: /^https$/ })]).default(''),
  CORS_ORIGINS: z
    .string()
    .optional()
    .default(
      'http://localhost:3000,http://127.0.0.1:3000,http://localhost:4173,http://127.0.0.1:4173'
    ),
  JWT_ACCESS_SECRET: z.string().optional().default(''),
  JWT_REFRESH_SECRET: z.string().optional().default(''),
  GEMINI_API_KEY: z.string().optional().default(''),
  TURNSTILE_SITE_KEY: z.string().optional().default(''),
  TURNSTILE_SECRET_KEY: z.string().optional().default(''),
  RESEND_API_KEY: z.string().optional().default(''),
  EMAIL_FROM: z.string().optional().default(''),
  TEAM_NOTIFICATION_EMAIL: z.string().optional().default('insyraatech@gmail.com'),
  STORAGE_PROVIDER: z.enum(['local', 's3', 'cloudinary']).default('local'),
  UPLOAD_DIR: z
    .string()
    .optional()
    .default(
      process.env.VERCEL === '1' ? '/tmp/synergyx-uploads' : path.join(rootDir, 'server', 'uploads')
    ),
  CLOUDINARY_CLOUD_NAME: z.string().optional().default(''),
  CLOUDINARY_API_KEY: z.string().optional().default(''),
  CLOUDINARY_API_SECRET: z.string().optional().default(''),
  S3_ENDPOINT: z.string().optional().default(''),
  S3_BUCKET: z.string().optional().default(''),
  S3_PUBLIC_BASE_URL: z.string().optional().default(''),
  ADMIN_SEED_EMAIL: z.string().optional().default(''),
  ADMIN_SEED_PASSWORD: z.string().optional().default(''),
  COOKIE_SAME_SITE: z.enum(['lax', 'none', 'auto']).optional().default('auto'),
});

const parsed = EnvSchema.parse(process.env);

const hasMongoUri = Boolean(parsed.MONGODB_URI.trim());
const hasValidJwtSecrets =
  parsed.JWT_ACCESS_SECRET.length >= 32 && parsed.JWT_REFRESH_SECRET.length >= 32;
const configWarnings: string[] = [];

if (parsed.NODE_ENV === 'production') {
  if (!hasMongoUri) {
    configWarnings.push('MONGODB_URI is required in production.');
  }
  if (!hasValidJwtSecrets) {
    configWarnings.push(
      'JWT_ACCESS_SECRET and JWT_REFRESH_SECRET (>=32 chars) are required in production.'
    );
  }
}

const vercelOrigins = [
  process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '',
  process.env.VERCEL_BRANCH_URL ? `https://${process.env.VERCEL_BRANCH_URL}` : '',
  process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : '',
].filter(Boolean);

const normalizedCorsOrigins = Array.from(
  new Set([
    ...[parsed.CORS_SITE_ORIGIN, ...parsed.CORS_ORIGINS.split(',')]
      .map((o) => o.trim().replace(/\/+$/, ''))
      .filter(Boolean),
    ...vercelOrigins,
  ])
);

const resolvedCookieSameSite: 'lax' | 'none' =
  parsed.COOKIE_SAME_SITE === 'auto'
    ? parsed.NODE_ENV === 'production' &&
      normalizedCorsOrigins.some((o) => o.startsWith('https://'))
      ? 'none'
      : 'lax'
    : parsed.COOKIE_SAME_SITE;

export const env = {
  ...parsed,
  isProd: parsed.NODE_ENV === 'production',
  isTest: parsed.NODE_ENV === 'test',
  hasMongoUri,
  hasValidJwtSecrets,
  configWarnings,
  cookieSameSite: resolvedCookieSameSite,
  corsOrigins: normalizedCorsOrigins,
  jwtAccessSecret:
    parsed.JWT_ACCESS_SECRET || 'dev-only-access-secret-change-in-production-32chars',
  jwtRefreshSecret:
    parsed.JWT_REFRESH_SECRET || 'dev-only-refresh-secret-change-in-production-32chars',
};
