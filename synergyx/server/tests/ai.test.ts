import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

// The provider is faked here: these tests cover our handling of it, not Gemini itself.
const sent: Array<{ history: unknown[]; config: Record<string, unknown> }> = [];
let failWith: (Error & { status?: number }) | null = null;
let chunks: string[] = [];

vi.mock('@google/genai', () => ({
  ThinkingLevel: { LOW: 'LOW' },
  GoogleGenAI: class {
    chats = {
      create: (options: { history: unknown[]; config: Record<string, unknown> }) => {
        sent.push(options);
        return {
          sendMessageStream: async () => {
            if (failWith) throw failWith;
            return (async function* () {
              for (const text of chunks) yield { text };
            })();
          },
        };
      },
    };
  },
}));

describe('AI consultant stream with a configured provider', () => {
  let app: import('express').Express;

  beforeAll(async () => {
    vi.stubEnv('GEMINI_API_KEY', 'test-key-not-real');
    vi.resetModules();
    const { createApp } = await import('../src/app.js');
    app = createApp();
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterAll(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  const ask = (history: unknown[] = []) =>
    request(app).post('/api/ai/chat/stream').send({ message: 'Hello', history });

  it('streams chunks, then the full reply, and keeps a long conversation', async () => {
    failWith = null;
    chunks = ['We build ', 'websites.'];
    const history = Array.from({ length: 14 }, (_, i) => ({
      role: i % 2 ? 'model' : 'user',
      text: `turn ${i}`,
    }));
    const res = await ask(history);
    expect(res.text).toContain('data: {"text":"We build "}');
    expect(res.text).toContain('"done":true,"reply":"We build websites."');
    expect(sent.at(-1)!.history).toHaveLength(14);
  });

  it.each([
    [500, 'temporarily unavailable'],
    [429, 'busy right now'],
  ])('reports a provider %s without leaking details', async (status, message) => {
    failWith = Object.assign(new Error('secret provider detail'), { status });
    const res = await ask();
    expect(res.text).toContain(message);
    expect(res.text).not.toContain('secret provider detail');
  });

  it('treats an empty reply as an error', async () => {
    failWith = null;
    chunks = [];
    const res = await ask();
    expect(res.text).toContain('"error"');
  });
});
