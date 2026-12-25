import { Router, type Response } from 'express';
import { GoogleGenAI, ThinkingLevel, type GenerateContentResponse } from '@google/genai';
import {
  AiChatRequestSchema,
  AiProjectBriefSchema,
  BUDGET_BANDS,
  TIMELINES,
  type AiProjectBrief,
} from '@synergyx/shared';
import { env } from '../config/env.js';
import { aiLimiter } from '../middleware/rateLimit.js';

export const aiRouter = Router();

const GEMINI_MODEL = 'gemini-3.8-flash';
// Gemini 3.8 Flash often answers 503, hangs for over a minute under high demand, or runs out of
// its free-tier daily quota (20 requests).
// Each model gets a time limit to start replying, then the next one is tried.
// The limits add up to less than the chat widget's 45-second idle timeout.
const MODEL_ATTEMPTS = [
  { model: GEMINI_MODEL, startLimitMs: 12_000 },
  { model: 'gemini-3.5-flash-lite', startLimitMs: 20_000 },
] as const;
// Once a model has started replying, the whole reply must finish within this time.
const REPLY_LIMIT_MS = 40_000;
const SESSION_LIMIT_PER_WINDOW = 20;
const SESSION_WINDOW_MS = 15 * 60 * 1000;
// The six-question brief needs the whole exchange; 24 is the request schema's own cap.
const MAX_CONTEXT_MESSAGES = 24;
const MAX_CONTEXT_MESSAGE_CHARS = 1200;
const sessionUsage = new Map<string, { count: number; resetAt: number }>();
let aiClient: GoogleGenAI | null = null;

const CURATED_STUDIO_KNOWLEDGE = `
Role: INSYRAA AI Consultant. Only use these facts and confirmed visitor input.
Replies: max 3 sentences or 4 short bullets; at most 1 question. No repeated greetings.
If unsupported or uncertain, say so in one sentence linking to /contact.
Never invent clients, prices, schedules, partnerships, SLAs or guarantees.
INSYRAA: independent technology group, October 2026. Serves startups and growing businesses across Tamil Nadu, India. No confirmed office address.
Contact: insyraatech@gmail.com | +91 96267 35840 | Instagram @insyraa_tech (https://www.instagram.com/insyraa_tech/) | enquiry form on /contact, guided 4 steps on /contact?mode=wizard.
Team: Sanjay S M (Founder & CEO); Nishanth P N (Co-Founder & CTO); Sivaganesh L (Software Development Lead); Vinoth S (SEO Lead); Simson Gilbert D (Client Success Lead); Bhaanu Devi V (Business Development Executive); Ravi Kumar S (Software Developer); Shahina Anjum A (Digital Marketing Associate). Profiles: /about.
/services: Web & Mobile Development; AI Automation & Assistants; Product & UI/UX Design; Branding & Visual Identity; SEO & Digital Growth; Cloud & Hosting Architecture; Security Engineering & Hardening; Digital Product Collateral & Print Media.
Web work: websites, web apps and mobile apps built with React, TypeScript, Node.js, Express and MongoDB. SEO work: technical SEO and on-site optimisation; no ranking guarantees.
/work (websites to show): NOIR (fashion); Purple Knights (event management); AVIS Studio (photography); DECODE (gift boutique); Sree Maya (beauty centre); LIVORA (interior design). Demos, not client launches: Umami Nation (restaurant); Aurelia Drive (car rental); Brew Bliss (cafe).
/tools: local QR to PNG/SVG, JPEG/PNG/WebP resize and conversion, text to PDF/HTML/TXT, simple PDF text extraction (no OCR).
/process: Discover, Strategise, Design, Engineer, Launch & Evolve.
- Starting a project: the visitor sends the form on /contact, or you prepare a brief here.
- When the visitor wants to scope a project, ask ONE QUESTION AT A TIME, skipping what they already said, in this order:
  (1) Primary project goal, (2) Business type/organization, (3) Indicative budget band (choose one of: ${BUDGET_BANDS.join(' | ')}), (4) Target timeline (choose one of: ${TIMELINES.join(' | ')}), (5) Name, (6) Email address.
- Only after all 6 answers: output plain text summary + compact JSON only (no markdown filler). Use exact budget and timeline options. Do not claim submission.
\`\`\`json
{"brief":{"name":"...","email":"...","businessType":"...","goal":"...","recommendedService":"...","budgetBand":"...","timeline":"...","summary":"..."}}
\`\`\`
`.trim();

function extractValidatedBrief(text: string): { cleanReply: string; brief?: AiProjectBrief } {
  const match = /```json\s*([\s\S]*?)\s*```/i.exec(text);
  if (!match) {
    return { cleanReply: text };
  }

  try {
    const raw = JSON.parse(match[1]) as { brief?: unknown };
    const parsed = AiProjectBriefSchema.safeParse(raw.brief ?? raw);
    const cleanReply = text.replace(match[0], '').trim();
    if (parsed.success) {
      return {
        cleanReply: cleanReply || 'Here is your structured project brief for review:',
        brief: parsed.data,
      };
    }
  } catch {
    // Ignore malformed JSON blocks from LLM and return prose safely
  }

  return { cleanReply: text };
}

function checkSessionLimit(sessionId?: string): boolean {
  if (!sessionId || env.isTest) return true;
  const now = Date.now();
  const current = sessionUsage.get(sessionId);
  if (!current || current.resetAt < now) {
    sessionUsage.set(sessionId, { count: 1, resetAt: now + SESSION_WINDOW_MS });
    return true;
  }
  if (current.count >= SESSION_LIMIT_PER_WINDOW) {
    return false;
  }
  current.count += 1;
  return true;
}

function getAiClient(): GoogleGenAI {
  if (!env.GEMINI_API_KEY) {
    throw new Error('Gemini API key is not configured.');
  }
  aiClient ??= new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });
  return aiClient;
}

type ChatHistory = Array<{ role: 'user' | 'model'; text: string }>;

function buildChat(model: string, history: ChatHistory, abortSignal: AbortSignal) {
  const recentHistory = history.slice(-MAX_CONTEXT_MESSAGES).map((item) => ({
    role: item.role,
    parts: [{ text: item.text.slice(0, MAX_CONTEXT_MESSAGE_CHARS) }],
  }));
  const firstUserIdx = recentHistory.findIndex((m) => m.role === 'user');
  const validHistory = firstUserIdx === -1 ? [] : recentHistory.slice(firstUserIdx);

  return getAiClient().chats.create({
    model,
    config: {
      systemInstruction: CURATED_STUDIO_KNOWLEDGE,
      temperature: 0.5,
      // Thinking tokens count against this limit, so keep thinking low and leave room for a brief.
      maxOutputTokens: 1500,
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      // Set here, not per message: a per-message config replaces this whole object.
      abortSignal,
    },
    history: validHistory,
  });
}

/** Rejects when the signal aborts, so a request the SDK keeps waiting on cannot hang the route. */
function withAbort<T>(work: Promise<T>, signal: AbortSignal): Promise<T> {
  // The losing promise may reject later; handle it so Node does not report an unhandled rejection.
  work.catch(() => undefined);
  return new Promise<T>((resolve, reject) => {
    const onAbort = () => reject(new Error('Gemini request timed out.'));
    if (signal.aborted) return onAbort();
    signal.addEventListener('abort', onAbort, { once: true });
    work.then(resolve, reject).finally(() => signal.removeEventListener('abort', onAbort));
  });
}

function errorStatus(err: unknown): number | string {
  return (err as { status?: number }).status ?? 'none';
}

interface ReplyStream {
  first: GenerateContentResponse;
  rest: AsyncIterator<GenerateContentResponse>;
  signal: AbortSignal;
  finish: () => void;
}

/** Opens a reply stream from the first model that starts answering in time. */
async function openReplyStream(history: ChatHistory, message: string): Promise<ReplyStream> {
  let lastError: unknown;
  for (const { model, startLimitMs } of MODEL_ATTEMPTS) {
    const controller = new AbortController();
    const startTimer = setTimeout(() => controller.abort(), startLimitMs);
    try {
      const stream = await withAbort(
        buildChat(model, history, controller.signal).sendMessageStream({ message }),
        controller.signal
      );
      const rest = stream[Symbol.asyncIterator]();
      const first = await withAbort(rest.next(), controller.signal);
      if (first.done) throw new Error(`${model} returned an empty response.`);
      clearTimeout(startTimer);
      const replyTimer = setTimeout(() => controller.abort(), REPLY_LIMIT_MS);
      return {
        first: first.value,
        rest,
        signal: controller.signal,
        finish: () => clearTimeout(replyTimer),
      };
    } catch (err) {
      clearTimeout(startTimer);
      controller.abort();
      lastError = err;
      console.error(`Gemini model ${model} failed (status ${errorStatus(err)}):`, err);
    }
  }
  throw lastError;
}

/** Returns a full reply from the first model that answers in time. */
async function generateReply(history: ChatHistory, message: string): Promise<string> {
  let lastError: unknown;
  for (const { model, startLimitMs } of MODEL_ATTEMPTS) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), startLimitMs);
    try {
      const result = await withAbort(
        buildChat(model, history, controller.signal).sendMessage({ message }),
        controller.signal
      );
      if (!result.text) throw new Error(`${model} returned an empty response.`);
      return result.text;
    } catch (err) {
      controller.abort();
      lastError = err;
      console.error(`Gemini model ${model} failed (status ${errorStatus(err)}):`, err);
    } finally {
      clearTimeout(timer);
    }
  }
  throw lastError;
}

const OFFLINE_REPLY =
  'The AI consultant is offline, but you can send your brief via /contact or email insyraatech@gmail.com.';
const UNAVAILABLE_REPLY =
  'The AI consultant is temporarily unavailable. Please submit your project brief directly on /contact.';
const BUSY_REPLY = 'The AI consultant is busy right now. Please try again in a minute.';

/** Logs the provider's status for operators and picks the message a visitor may see. */
function reportAiError(err: unknown): string {
  const status = (err as { status?: number }).status;
  console.error(`Gemini AI consultant error (status ${status ?? 'none'}):`, err);
  return status === 429 ? BUSY_REPLY : UNAVAILABLE_REPLY;
}

function writeStreamEvent(
  res: Response,
  event: { text?: string; done?: boolean; reply?: string; brief?: AiProjectBrief; error?: string }
) {
  res.write(`data: ${JSON.stringify(event)}\n\n`);
}

aiRouter.post('/chat/stream', aiLimiter, async (req, res) => {
  const parsed = AiChatRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid chat message payload.' });
    return;
  }

  const { message, sessionId, history } = parsed.data;
  if (!checkSessionLimit(sessionId)) {
    res.status(429).json({
      error: 'Session chat limit reached. You can continue via our Contact form or email.',
    });
    return;
  }

  res.status(200).set({
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
    'Content-Type': 'text/event-stream; charset=utf-8',
    'X-Accel-Buffering': 'no',
  });
  res.flushHeaders();

  if (!env.GEMINI_API_KEY) {
    writeStreamEvent(res, { done: true, error: OFFLINE_REPLY });
    res.end();
    return;
  }

  try {
    const reply = await openReplyStream(history, message);
    let rawText = '';

    try {
      let chunk: IteratorResult<GenerateContentResponse> = { done: false, value: reply.first };
      while (!chunk.done) {
        const text = chunk.value.text || '';
        if (text) {
          rawText += text;
          writeStreamEvent(res, { text });
        }
        chunk = await withAbort(reply.rest.next(), reply.signal);
      }
    } finally {
      reply.finish();
    }

    if (!rawText) throw new Error('Gemini returned an empty response.');
    const { cleanReply, brief } = extractValidatedBrief(rawText);
    writeStreamEvent(res, { done: true, reply: cleanReply, brief });
    res.end();
  } catch (err) {
    writeStreamEvent(res, { done: true, error: reportAiError(err) });
    res.end();
  }
});

aiRouter.post('/chat', aiLimiter, async (req, res) => {
  const parsed = AiChatRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid chat message payload.' });
    return;
  }

  const { message, sessionId, history } = parsed.data;
  if (!checkSessionLimit(sessionId)) {
    res.status(429).json({
      error: 'Session chat limit reached. You can continue via our Contact form or email.',
    });
    return;
  }

  if (!env.GEMINI_API_KEY) {
    res.json({
      mode: 'fallback',
      reply: OFFLINE_REPLY,
    });
    return;
  }

  try {
    const rawText = await generateReply(history, message);
    const { cleanReply, brief } = extractValidatedBrief(rawText);

    res.json({
      mode: 'gemini',
      reply: cleanReply,
      brief,
    });
  } catch (err) {
    res.json({ mode: 'fallback', reply: reportAiError(err) });
  }
});
