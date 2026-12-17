import express, { type NextFunction, type Request, type Response } from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.js';
import { generalLimiter } from './middleware/rateLimit.js';
import { adminRouter } from './routes/admin.js';
import { aiRouter } from './routes/ai.js';
import { authRouter } from './routes/auth.js';
import { careersRouter } from './routes/careers.js';
import { communityRouter } from './routes/community.js';
import { enquiriesRouter } from './routes/enquiries.js';
import { healthRouter } from './routes/health.js';
import { portalRouter } from './routes/portal.js';
import { pricingRouter } from './routes/pricing.js';

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);
  app.use('/api', (_req, res, next) => {
    res.set('X-Robots-Tag', 'noindex, nofollow');
    next();
  });

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'", 'https://challenges.cloudflare.com'],
          styleSrc: ["'self'", "'unsafe-inline'"],
          imgSrc: ["'self'", 'data:', 'blob:'],
          fontSrc: ["'self'", 'data:'],
          connectSrc: ["'self'", 'https://challenges.cloudflare.com'],
          frameSrc: ['https://challenges.cloudflare.com'],
          objectSrc: ["'none'"],
          upgradeInsecureRequests: env.isProd ? [] : null,
        },
      },
    })
  );

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin) {
          callback(null, true);
          return;
        }
        if (env.corsOrigins.includes(origin)) {
          callback(null, true);
          return;
        }
        callback(new Error('Origin not allowed by CORS'));
      },
      credentials: true,
    })
  );

  app.use(cookieParser());
  app.use(express.json({ limit: '100kb' }));
  app.use(express.urlencoded({ extended: false, limit: '100kb' }));
  app.use(generalLimiter);

  app.get(['/', '/api'], (_req, res) => {
    res.json({ ok: true, service: 'synergyx-api', health: '/api/health' });
  });

  app.use('/api/health', healthRouter);
  app.use('/api/enquiries', enquiriesRouter);
  app.use('/api/ai', aiRouter);
  app.use('/api/pricing', pricingRouter);
  app.use('/api/careers', careersRouter);
  app.use('/api/community', communityRouter);
  app.use('/api/auth', authRouter);
  app.use('/api/admin', adminRouter);
  app.use('/api/portal', portalRouter);

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API route not found.' });
  });

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    const message = err instanceof Error ? err.message : 'Internal server error';
    if (message.includes('CORS')) {
      res.status(403).json({ error: 'CORS origin forbidden.' });
      return;
    }
    if (!env.isTest) {
      console.error('Unhandled API error:', err);
    }
    res.status(500).json({ error: 'Internal server error.' });
  });

  return app;
}
