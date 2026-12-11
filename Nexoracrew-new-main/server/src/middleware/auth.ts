import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export const ACCESS_COOKIE_NAME = 'synergyx_access';
export const REFRESH_COOKIE_NAME = 'synergyx_refresh';

export interface AuthTokenPayload {
  userId: string;
  email: string;
  role: 'admin' | 'client';
}

export interface AuthenticatedRequest extends Request {
  auth?: AuthTokenPayload;
}

export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function assertJwtConfigured(): void {
  if (env.isProd && !env.hasValidJwtSecrets) {
    throw new Error('Server JWT secrets are not configured.');
  }
}

export function signAccessToken(payload: AuthTokenPayload): string {
  assertJwtConfigured();
  return jwt.sign(payload, env.jwtAccessSecret, { expiresIn: '15m' });
}

export function signRefreshToken(payload: AuthTokenPayload): string {
  assertJwtConfigured();
  return jwt.sign(payload, env.jwtRefreshSecret, {
    expiresIn: '7d',
    jwtid: crypto.randomUUID(),
  });
}

export function verifyAccessToken(token: string): AuthTokenPayload {
  assertJwtConfigured();
  return jwt.verify(token, env.jwtAccessSecret) as AuthTokenPayload;
}

export function verifyRefreshToken(token: string): AuthTokenPayload {
  assertJwtConfigured();
  return jwt.verify(token, env.jwtRefreshSecret) as AuthTokenPayload;
}

export function setAuthCookies(res: Response, accessToken: string, refreshToken: string): void {
  const baseOptions = {
    httpOnly: true,
    secure: env.isProd || env.cookieSameSite === 'none',
    sameSite: env.cookieSameSite,
    path: '/',
  };

  res.cookie(ACCESS_COOKIE_NAME, accessToken, {
    ...baseOptions,
    maxAge: 15 * 60 * 1000,
  });

  res.cookie(REFRESH_COOKIE_NAME, refreshToken, {
    ...baseOptions,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

export function clearAuthCookies(res: Response): void {
  const options = {
    httpOnly: true,
    secure: env.isProd || env.cookieSameSite === 'none',
    sameSite: env.cookieSameSite,
    path: '/',
  };
  res.clearCookie(ACCESS_COOKIE_NAME, options);
  res.clearCookie(REFRESH_COOKIE_NAME, options);
}

export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const token = (req.cookies as Record<string, string | undefined> | undefined)?.[
    ACCESS_COOKIE_NAME
  ];
  if (!token) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }

  if (env.isProd && !env.hasValidJwtSecrets) {
    res.status(503).json({ error: 'Authentication secrets are not configured on this server.' });
    return;
  }

  try {
    req.auth = verifyAccessToken(token);
    next();
  } catch {
    res.status(401).json({ error: 'Session expired or invalid.' });
  }
}

export function requireRole(role: 'admin' | 'client') {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.auth) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    if (req.auth.role !== role) {
      res.status(403).json({ error: 'Insufficient permissions.' });
      return;
    }
    next();
  };
}
