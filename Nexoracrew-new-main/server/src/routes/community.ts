import { Router } from 'express';
import { EventRegistrationSchema, formatZodFieldErrors } from '@nexoracrew/shared';
import { formLimiter } from '../middleware/rateLimit.js';
import { verifySpamProtection } from '../middleware/turnstile.js';
import { Article, CommunityEvent, EventRegistration } from '../models/Community.js';
import { generateReferenceId } from '../utils/reference.js';

export const communityRouter = Router();

communityRouter.get('/', async (_req, res) => {
  const [events, articles] = await Promise.all([
    CommunityEvent.find().sort({ status: -1, createdAt: -1 }).lean(),
    Article.find().sort({ createdAt: -1 }).lean(),
  ]);

  res.json({ events, articles });
});

communityRouter.post('/register', formLimiter, async (req, res) => {
  const parsed = EventRegistrationSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: 'Please check the highlighted fields.',
      fieldErrors: formatZodFieldErrors(parsed.error),
    });
    return;
  }

  const data = parsed.data;
  const spamCheck = await verifySpamProtection({
    honeypot: data.honeypot,
    turnstileToken: data.turnstileToken,
    remoteIp: req.ip,
  });
  if (!spamCheck.ok) {
    res.status(400).json({ error: spamCheck.reason || 'Invalid registration.' });
    return;
  }

  const event = await CommunityEvent.findOne({ slug: data.eventId }).lean();
  if (!event) {
    res.status(404).json({ error: 'Selected event was not found.' });
    return;
  }
  if (event.status !== 'upcoming') {
    res.status(400).json({ error: 'Registration is closed for past events.' });
    return;
  }

  const referenceId = generateReferenceId('EVT');
  await EventRegistration.create({
    referenceId,
    eventId: data.eventId,
    fullName: data.fullName,
    email: data.email,
    organization: data.organization || undefined,
    role: data.role || undefined,
  });

  res.status(201).json({
    referenceId,
    message: 'Event registration confirmed.',
  });
});
