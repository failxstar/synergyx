import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

// The provider is faked here: these tests cover our handling of it, not Gemini itself.
type Behaviour = 'hang' | { status: number } | string[];
const behaviour = new Map<string, Behaviour>();
const created: Array<{ model: string; config: Record<string, unknown> }> = [];

/** Never settles until the request is aborted, like a provider holding the connection open. */
const hangUntilAborted = (signal: AbortSignal) =>
  new Promise<never>((_, reject) => {
    signal.addEventListener('abort', () => reject(new Error('aborted')), { once: true });
  });

function respond(model: string, signal: AbortSignal): Promise<string[]> {
  const plan = behaviour.get(model) ?? { status: 404 };
  if (plan === 'hang') return hangUntilAborted(signal);
  if (!Array.isArray(plan)) {
    return Promise.reject(Object.assign(new Error('secret provider detail'), plan));
  }
  return Promise.resolve(plan);
}

vi.mock('@google/genai', () => ({
  ThinkingLevel: { LOW: 'LOW' },
  GoogleGenAI: class {
    chats = {
      create: (options: { model: string; config: Record<string, unknown> }) => {
        created.push(options);
        const signal = options.config.abortSignal as AbortSignal;
        return {
          sendMessageStream: async () => {
            const parts = await respond(options.model, signal);
            return (async function* () {
              for (const text of parts) yield { text };
            })();
          },
          sendMessage: async () => ({ text: (await respond(options.model, signal)).join('') }),
        };
      },
    };
  },
}));

describe('AI consultant model fallback', () => {
  let app: import('express').Express;

  beforeAll(async () => {
    vi.stubEnv('GEMINI_API_KEY', 'test-key-not-real');
    vi.resetModules();
    const { createApp } = await import('../src/app.js');
    app = createApp();
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  beforeEach(() => {
    behaviour.clear();
    created.length = 0;
  });

  afterAll(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  const stream = () => request(app).post('/api/ai/chat/stream').send({ message: 'Hello' });

  it('streams the main model when it answers', async () => {
    behaviour.set('gemini-3.8-flash', ['We build ', 'websites.']);
    const res = await stream();
    expect(res.text).toContain('data: {"text":"We build "}');
    expect(res.text).toContain('"done":true,"reply":"We build websites."');
    expect(created.map((c) => c.model)).toEqual(['gemini-3.8-flash']);
  });

  it('falls back when the main model is overloaded, keeping the studio prompt', async () => {
    behaviour.set('gemini-3.8-flash', { status: 503 });
    behaviour.set('gemini-3.5-flash-lite', ['Backup ', 'reply.']);
    const res = await stream();
    expect(res.text).toContain('"done":true,"reply":"Backup reply."');
    expect(created.map((c) => c.model)).toEqual(['gemini-3.8-flash', 'gemini-3.5-flash-lite']);
    for (const { config } of created) {
      expect(config.systemInstruction).toContain('INSYRAA AI Consultant');
    }
  });

  it('stops waiting for a model that hangs and uses the next one', async () => {
    behaviour.set('gemini-3.8-flash', 'hang');
    behaviour.set('gemini-3.5-flash-lite', ['Still here.']);
    const started = Date.now();
    const res = await stream();
    expect(res.text).toContain('"done":true,"reply":"Still here."');
    // The main model gets 12 seconds; the reply must not wait much longer than that.
    expect(Date.now() - started).toBeLessThan(15_000);
  }, 20_000);

  it('reports a clear error when every model fails, without leaking details', async () => {
    behaviour.set('gemini-3.8-flash', { status: 503 });
    behaviour.set('gemini-3.5-flash-lite', { status: 500 });
    const res = await stream();
    expect(res.text).toContain('temporarily unavailable');
    expect(res.text).not.toContain('secret provider detail');
  });

  it('applies the same fallback to the non-streaming route', async () => {
    behaviour.set('gemini-3.8-flash', { status: 503 });
    behaviour.set('gemini-3.5-flash-lite', ['Plain reply.']);
    const res = await request(app).post('/api/ai/chat').send({ message: 'Hello' });
    expect(res.body).toEqual({ mode: 'gemini', reply: 'Plain reply.' });
  });
});
