import type { IncomingMessage, ServerResponse } from 'node:http';
import { createApp } from './app.js';
import { connectDatabase, ensureSeededDefaults } from './db/connect.js';

const app = createApp();
let initPromise: Promise<void> | null = null;

async function ensureReady(): Promise<void> {
  if (!initPromise) {
    initPromise = (async () => {
      await connectDatabase();
      await ensureSeededDefaults();
    })().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  return initPromise;
}

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  await ensureReady();
  app(req, res);
}
