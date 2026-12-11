import { Router } from 'express';
import mongoose from 'mongoose';
import { env } from '../config/env.js';

export const healthRouter = Router();

healthRouter.get('/', (_req, res) => {
  res.json({
    ok: true,
    service: 'nexoracrew-api',
    dbConnected: mongoose.connection.readyState === 1,
    features: {
      geminiConfigured: Boolean(env.GEMINI_API_KEY),
      turnstileConfigured: Boolean(env.TURNSTILE_SECRET_KEY),
      emailConfigured: Boolean(env.RESEND_API_KEY && env.EMAIL_FROM),
      storageProvider: env.STORAGE_PROVIDER,
    },
  });
});
