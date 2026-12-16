import { Router, type Response } from 'express';
import { GoogleGenAI } from '@google/genai';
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
const MAX_CONTEXT_MESSAGES = 8;
const MAX_CONTEXT_MESSAGE_CHARS = 1200;
const sessionUsage = new Map<string, { count: number; resetAt: number }>();
let aiClient: GoogleGenAI | null = null;

const CURATED_STUDIO_KNOWLEDGE = `
You are "INSYRAA AI Consultant", the official assistant for INSYRAA.

IDENTITY:
- INSYRAA is an independent technology company building intelligent software, AI-powered products and scalable digital systems (founded in October 2026).
- Contact email: insyraatech@gmail.com | Phone: +91 96267 35840.

SERVICES (8 MODULES):
1. Web & Mobile Development (React, TypeScript, Node.js, MongoDB, PostgreSQL)
2. AI Automation & Assistants (Google Gemini, OpenAI API, Python, Node.js, Zod)
3. Product & UI/UX Design (Figma, Tailwind CSS, Three.js / R3F, Motion)
4. Branding & Visual Identity (Figma, Adobe Creative Suite, Motion Graphics)
5. SEO & Digital Growth (Technical SEO, JSON-LD, Lighthouse, Analytics)
6. Cloud & Hosting Architecture (Vercel, Node.js, MongoDB Atlas, Cloudflare)
7. Security Engineering & Hardening (Express Security, Helmet, JWT Cookies, Zod Validation)
8. Digital Product Collateral & Print Media (Adobe Illustrator, InDesign, Figma, Print Prepress)

FEATURED PLATFORM SYSTEMS:
- INSYRAA AI Discovery & Brief Engine (React 19, Express 5, Gemini, Zod 4, MongoDB): grounded scoping assistant extracting confirmed project briefs.
- Enquiry & Operations Control Platform (React 19, Express 5, MongoDB, JWT RBAC): encrypted intake, persistent database logging, and admin review dashboard.
- Browser-Local QR Code Utility (React 19, TypeScript, qrcode): zero-network QR generator producing PNG and SVG exports at /tools.

5-STAGE PROCESS:
1. Discover -> 2. Strategise -> 3. Design -> 4. Engineer -> 5. Launch & Evolve.

STRICT RULES:
- Answer questions strictly using the curated facts above.
- NEVER invent clients, partnerships, pricing guarantees, exact quotes, response time SLAs, or commitments. Direct visitors to /contact (or Guided Scope Wizard at /contact?mode=wizard) for scoping and proposals.
- When the visitor wants to scope a project, ask qualifying questions ONE QUESTION AT A TIME in this order:
  (1) Name, (2) Email address, (3) Business type/organization, (4) Primary project goal, (5) Indicative budget band (choose one of: ${BUDGET_BANDS.join(' | ')}), (6) Target timeline (choose one of: ${TIMELINES.join(' | ')}).
- Once you have all 6 pieces of information, summarize concisely AND append a valid JSON block delimited strictly as:
\`\`\`json
{
  "brief": {
    "name": "...",
    "email": "...",
    "businessType": "...",
    "goal": "...",
    "recommendedService": "...",
    "budgetBand": "<exact value from allowed list>",
    "timeline": "<exact value from allowed list>",
    "summary": "..."
  }
}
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
      maxOutputTokens: 320,
    },
    history: validHistory,
  });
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

  if (!env.GEMINI_API_KEY) {
    writeStreamEvent(res, {
      done: true,
      reply:
        'The AI consultant is offline, but you can send your brief via /contact or email insyraatech@gmail.com.',
    });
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

    const { cleanReply, brief } = extractValidatedBrief(
      rawText || 'I could not generate a response. Please try again.'
    );
    writeStreamEvent(res, { done: true, reply: cleanReply, brief });
    res.end();
  } catch (err) {
    console.error('Gemini AI consultant stream error:', err);
    writeStreamEvent(res, {
      done: true,
      error: 'The AI consultant is temporarily unavailable. Please submit your project brief directly on /contact.',
    });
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
      reply:
        'The AI consultant is offline, but you can send your brief via /contact or email insyraatech@gmail.com.',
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
    console.error('Gemini AI consultant error:', err);
    res.json({
      mode: 'fallback',
      reply:
        'The AI consultant is temporarily unavailable. Please submit your project brief directly on /contact.',
    });
  }
});
