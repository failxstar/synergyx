import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { AdminLoginSchema, formatZodFieldErrors } from '@synergyx/shared';
import { env } from '../config/env.js';
import {
  clearAuthCookies,
  hashToken,
  REFRESH_COOKIE_NAME,
  requireAuth,
  setAuthCookies,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  type AuthenticatedRequest,
} from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimit.js';
import { AdminUser } from '../models/AdminUser.js';
import { RefreshToken } from '../models/RefreshToken.js';

export const authRouter = Router();

authRouter.post('/login', authLimiter, async (req, res) => {
  if (env.isProd && !env.hasValidJwtSecrets) {
    res.status(503).json({ error: 'Authentication secrets are not configured on this server.' });
    return;
  }

  const parsed = AdminLoginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: 'Invalid credentials format.',
      fieldErrors: formatZodFieldErrors(parsed.error),
    });
    return;
  }

  const { email, password } = parsed.data;
  const user = await AdminUser.findOne({ email: email.toLowerCase() });
  if (!user) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  const validPassword = await bcrypt.compare(password, user.passwordHash);
  if (!validPassword) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  const tokenPayload = {
    userId: user._id.toString(),
    email: user.email,
    role: user.role,
  };

  const accessToken = signAccessToken(tokenPayload);
  const refreshToken = signRefreshToken(tokenPayload);

  await RefreshToken.create({
    userId: user._id,
    tokenHash: hashToken(refreshToken),
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
  });

  setAuthCookies(res, accessToken, refreshToken);
  res.json({
    user: {
      id: user._id.toString(),
      email: user.email,
      name: user.name,
      role: user.role,
    },
  });
});

authRouter.post('/refresh', async (req, res) => {
  if (env.isProd && !env.hasValidJwtSecrets) {
    res.status(503).json({ error: 'Authentication secrets are not configured on this server.' });
    return;
  }

  const rawToken = (req.cookies as Record<string, string | undefined> | undefined)?.[
    REFRESH_COOKIE_NAME
  ];
  if (!rawToken) {
    res.status(401).json({ error: 'Refresh token missing.' });
    return;
  }

  try {
    const payload = verifyRefreshToken(rawToken);
    const tokenHash = hashToken(rawToken);
    const stored = await RefreshToken.findOne({ tokenHash });

    if (!stored || stored.revokedAt || stored.expiresAt < new Date()) {
      clearAuthCookies(res);
      res.status(401).json({ error: 'Refresh token invalid or expired.' });
      return;
    }

    // Rotate refresh token
    stored.revokedAt = new Date();
    await stored.save();

    const user = await AdminUser.findById(payload.userId);
    if (!user) {
      clearAuthCookies(res);
      res.status(401).json({ error: 'User no longer exists.' });
      return;
    }

    const nextPayload = {
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
    };
    const nextAccess = signAccessToken(nextPayload);
    const nextRefresh = signRefreshToken(nextPayload);

    await RefreshToken.create({
      userId: user._id,
      tokenHash: hashToken(nextRefresh),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

    setAuthCookies(res, nextAccess, nextRefresh);
    res.json({ ok: true });
  } catch {
    clearAuthCookies(res);
    res.status(401).json({ error: 'Invalid refresh token.' });
  }
});

authRouter.post('/logout', async (req, res) => {
  const rawToken = (req.cookies as Record<string, string | undefined> | undefined)?.[
    REFRESH_COOKIE_NAME
  ];
  if (rawToken) {
    await RefreshToken.updateOne({ tokenHash: hashToken(rawToken) }, { revokedAt: new Date() });
  }
  clearAuthCookies(res);
  res.json({ ok: true });
});

authRouter.get('/me', requireAuth, async (req: AuthenticatedRequest, res) => {
  const user = await AdminUser.findById(req.auth?.userId).select('email name role').lean();
  if (!user) {
    res.status(401).json({ error: 'User not found.' });
    return;
  }
  res.json({
    user: {
      id: user._id.toString(),
      email: user.email,
      name: user.name,
      role: user.role,
    },
  });
});
