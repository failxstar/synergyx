import { env } from '../config/env.js';

export interface SpamCheckInput {
  honeypot?: string;
  turnstileToken?: string;
  remoteIp?: string;
}

export async function verifySpamProtection(
  input: SpamCheckInput
): Promise<{ ok: boolean; reason?: string }> {
  if (input.honeypot && input.honeypot.trim().length > 0) {
    return { ok: false, reason: 'Invalid submission.' };
  }

  if (!env.TURNSTILE_SECRET_KEY) {
    return { ok: true };
  }

  if (!input.turnstileToken) {
    return { ok: false, reason: 'Please complete the security verification check.' };
  }

  try {
    const body = new URLSearchParams({
      secret: env.TURNSTILE_SECRET_KEY,
      response: input.turnstileToken,
    });
    if (input.remoteIp) {
      body.append('remoteip', input.remoteIp);
    }

    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
    });

    if (!res.ok) {
      return { ok: false, reason: 'Security verification service unavailable.' };
    }

    const data = (await res.json()) as { success?: boolean };
    if (!data.success) {
      return { ok: false, reason: 'Security verification failed. Please retry.' };
    }

    return { ok: true };
  } catch {
    return { ok: false, reason: 'Unable to verify security check.' };
  }
}
