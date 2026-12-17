import http from 'node:http';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

describe('Vercel serverless handler in production without env secrets', () => {
  const originalNodeEnv = process.env.NODE_ENV;
  const originalMongo = process.env.MONGODB_URI;
  const originalAccess = process.env.JWT_ACCESS_SECRET;
  const originalRefresh = process.env.JWT_REFRESH_SECRET;
  let server: http.Server;
  let baseUrl = '';

  beforeAll(async () => {
    vi.resetModules();
    vi.stubEnv('CORS_SITE_ORIGIN', 'https://insyraa.com/');
    vi.stubEnv('CORS_ORIGINS', 'https://synergyx-client.vercel.app');
    process.env.NODE_ENV = 'production';
    delete process.env.MONGODB_URI;
    delete process.env.JWT_ACCESS_SECRET;
    delete process.env.JWT_REFRESH_SECRET;

    const { default: handler } = await import('../src/vercel.js');
    server = http.createServer((req, res) => {
      void handler(req, res);
    });
    await new Promise<void>((resolve) => {
      server.listen(0, '127.0.0.1', resolve);
    });
    const addr = server.address();
    const port = typeof addr === 'object' && addr ? addr.port : 0;
    baseUrl = `http://127.0.0.1:${port}`;
  });

  afterAll(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
    vi.unstubAllEnvs();
    process.env.NODE_ENV = originalNodeEnv;
    if (originalMongo !== undefined) process.env.MONGODB_URI = originalMongo;
    if (originalAccess !== undefined) process.env.JWT_ACCESS_SECRET = originalAccess;
    if (originalRefresh !== undefined) process.env.JWT_REFRESH_SECRET = originalRefresh;
  });

  it('allows the canonical site and existing origins but rejects unrelated preflights', async () => {
    const preflight = (origin: string) =>
      fetch(`${baseUrl}/api/ai/chat/stream`, {
        method: 'OPTIONS',
        headers: {
          Origin: origin,
          'Access-Control-Request-Method': 'POST',
          'Access-Control-Request-Headers': 'content-type',
        },
      });
    for (const origin of ['https://insyraa.com', 'https://synergyx-client.vercel.app']) {
      const res = await preflight(origin);
      expect(res.status).toBe(204);
      expect(res.headers.get('access-control-allow-origin')).toBe(origin);
      expect(res.headers.get('access-control-allow-credentials')).toBe('true');
    }
    const denied = await preflight('https://insyraa.com.example.org');
    expect(denied.status).toBe(403);
    expect(denied.headers.has('access-control-allow-origin')).toBe(false);
  });

  it('serves / and /api cleanly instead of crashing the function', async () => {
    const rRoot = await fetch(`${baseUrl}/`);
    expect(rRoot.status).toBe(200);
    const rootBody = (await rRoot.json()) as { ok: boolean; service: string };
    expect(rootBody.ok).toBe(true);
    expect(rootBody.service).toBe('synergyx-api');

    const rApi = await fetch(`${baseUrl}/api`);
    expect(rApi.status).toBe(200);
  });

  it('reports unconfigured production flags safely via /api/health', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    expect(res.status).toBe(200);
    const body = (await res.json()) as {
      ok: boolean;
      dbConnected: boolean;
      features: { mongodbConfigured: boolean; jwtConfigured: boolean };
    };
    expect(body.ok).toBe(true);
    expect(body.dbConnected).toBe(false);
    expect(body.features.mongodbConfigured).toBe(false);
    expect(body.features.jwtConfigured).toBe(false);
  });

  it('returns 503 JSON on DB-backed routes when MONGODB_URI is missing', async () => {
    const res = await fetch(`${baseUrl}/api/pricing`);
    expect(res.status).toBe(503);
    const body = (await res.json()) as { error: string };
    expect(body.error).toContain('Database connection unavailable');
  });
});
