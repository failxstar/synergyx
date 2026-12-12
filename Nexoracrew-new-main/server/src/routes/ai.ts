import { Router } from 'express';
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
const sessionUsage = new Map<string, { count: number; resetAt: number }>();

const CURATED_STUDIO_KNOWLEDGE = `
You are "INSYRAA AI Consultant", the official assistant for INSYRAA.

IDENTITY:
- INSYRAA is an independent technology company building intelligent software, AI-powered products and scalable digital systems (founded 25 Sep 2025).
- Contact email: sivag20060525@gmail.com | Phone: 7092104410.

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
        'Our AI consultant is currently offline because the Gemini API key is not configured on this server. You can explore services on /services, use the QR tool on /tools, or send your brief directly on /contact (sivag20060525@gmail.com).',
    });
    return;
  }

  try {
    const ai = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });
    const cleanHistory = history.map((item) => ({
      role: item.role,
      parts: [{ text: item.text }],
    }));

    const firstUserIdx = cleanHistory.findIndex((m) => m.role === 'user');
    const validHistory = firstUserIdx === -1 ? [] : cleanHistory.slice(firstUserIdx);

    const chat = ai.chats.create({
      model: GEMINI_MODEL,
      config: {
        systemInstruction: CURATED_STUDIO_KNOWLEDGE,
        temperature: 0.5,
      },
      history: validHistory,
    });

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
