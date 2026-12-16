import type { IncomingMessage, ServerResponse } from 'node:http';
import { createApp } from './app.js';
import { env } from './config/env.js';
import { connectDatabase, ensureSeededDefaults } from './db/connect.js';

const app = createApp();
let initPromise: Promise<void> | null = null;

async function ensureReady(): Promise<{ ok: boolean; reason?: string }> {
  if (env.isProd && !env.hasMongoUri && !env.USE_IN_MEMORY_DB) {
    return { ok: false, reason: 'MONGODB_URI is not configured.' };
  }

  if (!initPromise) {
    initPromise = (async () => {
      await connectDatabase();
      await ensureSeededDefaults();
    })().catch((err) => {
      initPromise = null;
      throw err;
    });
  }

  try {
    await initPromise;
    return { ok: true };
  } catch (err) {
    const reason = err instanceof Error ? err.message : 'Database connection failed.';
    console.error('[Vercel API Init Error]', err);
    return { ok: false, reason };
  }
}

function sendJson(res: ServerResponse, status: number, body: Record<string, unknown>): void {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(body));
}

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const urlPath = (req.url || '/').split('?')[0];
  const isHealthOrRoot = urlPath === '/' || urlPath === '/api' || urlPath === '/api/health';
  const isAiRoute = urlPath.startsWith('/api/ai');

  if (!isAiRoute) {
    const ready = await ensureReady();
    if (!ready.ok && !isHealthOrRoot) {
      sendJson(res, 503, {
        error: 'Database connection unavailable. Please verify MONGODB_URI and Atlas access.',
      });
      return;
    }
  }

  await new Promise<void>((resolve) => {
    res.once('finish', resolve);
    res.once('close', resolve);
    app(req, res);
  });
}
