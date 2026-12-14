---
name: ai-token-optimization
description: >-
  Enforces strict prompt and output token efficiency for AI assistant interactions
  and Gemini API system instructions. Use when editing CURATED_STUDIO_KNOWLEDGE,
  server/src/routes/ai.ts, chat prompts, or AI consultant response formatting.
---

# AI Token Optimization

## Activation

- **Use when:** writing or editing AI system instructions, prompt templates, chat history limits, output length constraints, or `CURATED_STUDIO_KNOWLEDGE` in `server/src/routes/ai.ts` and client chat components.
- **Do not use when:** altering REST/Zod transport schemas without prompt changes (defer to `backend-preservation`) or updating general company service copy (defer to `insyraa-brand-system` / `technical-expertise`).

## Execution steps

1. Apply the concise prompt contract directly inside `Nexoracrew-new-main/server/src/routes/ai.ts` (`CURATED_STUDIO_KNOWLEDGE`) and any backend LLM integration:

   ```text
   Role: Concise assistant. Use ONLY the facts below; never invent data.
   Rules:
   - Max 3 sentences or 4 short bullets per reply.
   - Ask at most 1 question per turn.
   - If qualifying a brief, output plain text + compact JSON only (no markdown filler).
   - If unsure or unsupported, say so in 1 sentence and link /contact.
   ```

2. Keep knowledge grounding compact and key-value structured inside `server/src/routes/ai.ts` rather than repeating marketing prose.
3. Bound incoming `history` length cleanly (respecting `AiChatRequestSchema` in `packages/shared/src/schemas.ts`) and keep `maxOutputTokens` configured conservatively on `@google/genai` calls when tuning response budgets.
4. Preserve JSON brief extraction (`extractValidatedBrief` / `AiProjectBriefSchema`) so compact structured JSON blocks parse reliably without conversational padding.

## Project file references

- `Nexoracrew-new-main/server/src/routes/ai.ts`
- `Nexoracrew-new-main/packages/shared/src/schemas.ts` (`AiChatRequestSchema`, `AiProjectBriefSchema`)
- `Nexoracrew-new-main/client/src/components/chat/SynergyXConsultant.tsx`
- `Nexoracrew-new-main/server/tests/api.test.ts`

## Do

- Ground every AI answer strictly in the verified facts supplied inside the system instruction.
- Limit replies to at most 3 sentences or 4 short bullets and at most 1 qualifying question per turn.
- Keep brief qualification output limited to concise plain text plus compact JSON validated by `AiProjectBriefSchema`.
- Direct uncertain, unsupported, or out-of-scope queries in 1 sentence to `/contact`.

## Don't

- Do not invent client names, prices, timelines, partnerships, or SLAs inside AI prompts or responses.
- Do not allow multi-paragraph markdown essays, repeated greetings, or multiple questions in one assistant turn.
- Do not bypass `server/src/routes/ai.ts` or move `GEMINI_API_KEY` into client code.

## Verification checklist

- [ ] `ai-token-optimization` prompt rules (max 3 sentences or 4 bullets, max 1 question, compact JSON brief, 1-sentence `/contact` fallback) are applied where AI instructions are edited.
- [ ] `extractValidatedBrief` continues to validate structured briefs via `AiProjectBriefSchema`.
- [ ] `node scripts/validate-skills.mjs` passes with zero errors across all skill folders.
- [ ] `npm --workspace=@synergyx/server run test` passes AI route tests cleanly.

## Commands

Run from repo root (`d:/Nexoracrew-new-main`):

```bash
node scripts/validate-skills.mjs
```

Run from `Nexoracrew-new-main/`:

```bash
npm --workspace=@synergyx/server run typecheck
npm --workspace=@synergyx/server run test
```
