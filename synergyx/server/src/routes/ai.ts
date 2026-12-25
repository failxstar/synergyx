import { Router, type Response } from 'express';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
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
const SESSION_LIMIT_PER_WINDOW = 20;
const SESSION_WINDOW_MS = 15 * 60 * 1000;
// The six-question brief needs the whole exchange; 24 is the request schema's own cap.
const MAX_CONTEXT_MESSAGES = 24;
const GEMINI_TIMEOUT_MS = 30_000;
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
Team: Sanjay S M (Founder & CEO); Nishanth P N (Co-Founder & CTO); Sivaganesh L (Software Development Lead); Vinoth S (SEO Lead); Simson Gilbert D (Client Success Lead); Bhaanu Devi V (Business Development Executive); Ravi Kumar S (Software Developer). Profiles: /about.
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
  aiClient ??= new GoogleGenAI({
    apiKey: env.GEMINI_API_KEY,
    httpOptions: { timeout: GEMINI_TIMEOUT_MS },
  });
  return aiClient;
}

function buildChat(history: Array<{ role: 'user' | 'model'; text: string }>) {
  const recentHistory = history.slice(-MAX_CONTEXT_MESSAGES).map((item) => ({
    role: item.role,
    parts: [{ text: item.text.slice(0, MAX_CONTEXT_MESSAGE_CHARS) }],
  }));
  const firstUserIdx = recentHistory.findIndex((m) => m.role === 'user');
  const validHistory = firstUserIdx === -1 ? [] : recentHistory.slice(firstUserIdx);

  return getAiClient().chats.create({
    model: GEMINI_MODEL,
    config: {
      systemInstruction: CURATED_STUDIO_KNOWLEDGE,
      temperature: 0.5,
      // Thinking tokens count against this limit, so keep thinking low and leave room for a brief.
      maxOutputTokens: 1500,
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
    },
    history: validHistory,
  });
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
    const chat = buildChat(history);
    const stream = await chat.sendMessageStream({ message });
    let rawText = '';

    for await (const chunk of stream) {
      const text = chunk.text || '';
      if (!text) continue;
      rawText += text;
      writeStreamEvent(res, { text });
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
    const chat = buildChat(history);
    const result = await chat.sendMessage({ message });
    const rawText = result.text || 'I could not generate a response. Please try again.';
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
