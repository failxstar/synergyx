import { rateLimit } from 'express-rate-limit';
import { env } from '../config/env.js';

const shouldSkip = () => env.isTest;

export const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  skip: shouldSkip,
  message: { error: 'Too many requests. Please slow down.' },
});

export const formLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  skip: shouldSkip,
  message: { error: 'Too many form submissions. Please try again later.' },
});

export const aiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  skip: shouldSkip,
  message: {
    error: 'AI consultant rate limit reached. Please wait a few minutes or use the Contact form.',
  },
});

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  skip: shouldSkip,
  message: { error: 'Too many authentication attempts. Please wait 15 minutes.' },
});
