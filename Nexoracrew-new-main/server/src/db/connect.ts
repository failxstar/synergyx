import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import { DEFAULT_PRICING_RULES } from '@synergyx/shared';
import { env } from '../config/env.js';
import { Article, CommunityEvent } from '../models/Community.js';
import { PricingConfig } from '../models/PricingConfig.js';

let memoryServerInstance: { stop: () => Promise<boolean>; getUri: () => string } | null = null;

function findCachedMongod(): string | undefined {
  let currentDir = process.cwd();
  try {
    if (typeof import.meta?.url === 'string') {
      currentDir = path.dirname(fileURLToPath(import.meta.url));
    }
  } catch {
    // fallback to cwd
  }
  const cacheDir = path.resolve(
    currentDir,
    '..',
    '..',
    '..',
    'node_modules',
    '.cache',
    'mongodb-memory-server'
  );
  if (!fs.existsSync(cacheDir)) return undefined;
  const entries = fs.readdirSync(cacheDir);
  const exe = entries.find(
    (f) => /^mongod-.*\.(exe|bin)$|^mongod-[^.]*$/.test(f) && !f.endsWith('.md5')
  );
  return exe ? path.join(cacheDir, exe) : undefined;
}

export async function connectDatabase(): Promise<void> {
  if (mongoose.connection.readyState === 1) return;

  let uri = env.MONGODB_URI;

  if (env.USE_IN_MEMORY_DB || (!uri && (env.NODE_ENV === 'development' || env.isTest))) {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    const cachedBinary = findCachedMongod();
    memoryServerInstance = await MongoMemoryServer.create(
      cachedBinary ? { binary: { systemBinary: cachedBinary } } : undefined
    );
    uri = memoryServerInstance.getUri();
    if (!env.isTest) {
      console.info('[DB] Connected to in-memory MongoDB instance (USE_IN_MEMORY_DB mode).');
    }
  }

  if (!uri) {
    throw new Error('MONGODB_URI is not set.');
  }

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 5000,
    connectTimeoutMS: 5000,
  });
}

export async function disconnectDatabase(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  if (memoryServerInstance) {
    await memoryServerInstance.stop();
    memoryServerInstance = null;
  }
}

export async function ensureSeededDefaults(): Promise<void> {
  const existingPricing = await PricingConfig.findOne({ key: 'default' });
  if (!existingPricing) {
    await PricingConfig.create({
      key: 'default',
      rules: DEFAULT_PRICING_RULES,
      updatedBy: 'system-seed',
    });
  }

  const eventCount = await CommunityEvent.countDocuments();
  if (eventCount === 0) {
    await CommunityEvent.insertMany([
      {
        slug: 'synergyx-builder-cohort',
        title: 'SynergyX AI & Web Builder Cohort',
        dateLabel: 'Open Intake',
        location: 'JJ College Incubation Centre & Hybrid',
        status: 'upcoming',
        description:
          'Hands-on engineering workshops, full-stack sprints, and technical mentorship for student builders.',
      },
      {
        slug: 'synergyx-launch-event-2025',
        title: 'SynergyX Launch Event',
        dateLabel: 'Dec 20, 2025 (Completed)',
        location: 'JJ College Auditorium',
        status: 'past',
        description:
          'Official campus launch showcase introducing SynergyX and partner collaborations.',
      },
    ]);
  }

  const articleCount = await Article.countDocuments();
  if (articleCount === 0) {
    await Article.insertMany([
      {
        slug: 'rise-of-ai-in-web-dev',
        title: 'The Rise of AI in Web Dev',
        publishedDate: 'Oct 12, 2025',
        category: 'Engineering',
        summary:
          'Combining typed TypeScript/React frontends with grounded server-side AI workflows.',
        content: [
          'Applied AI works best when paired with deterministic validation, clear domain boundaries, and server-side key management.',
          'At SynergyX, we treat language models as structured components behind Zod-validated endpoints rather than unguarded client scripts.',
        ],
      },
      {
        slug: '30-days-of-ai-recap',
        title: '30 Days of AI: Recap',
        publishedDate: 'Nov 01, 2025',
        category: 'Series',
        summary:
          'Key notes from our 30-day sprint testing practical AI tools across engineering and design.',
        content: [
          'Over 30 days, our student leads benchmarked AI workflows across UI drafting, documentation, and internal tooling.',
          'The core takeaway: grounded knowledge bases and human review matter far more than prompt novelty.',
        ],
      },
      {
        slug: 'startup-culture-in-college',
        title: 'Startup Culture in College',
        publishedDate: 'Dec 05, 2025',
        category: 'Studio',
        summary:
          'Operating an MSME-registered software studio inside an engineering incubation center.',
        content: [
          'Building for real campus and institutional users forces clear deadlines, security hygiene, and accountable maintenance.',
        ],
      },
    ]);
  }
}
