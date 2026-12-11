import { Router } from 'express';
import { EnquirySchema, formatZodFieldErrors } from '@nexoracrew/shared';
import { createEmailAdapter } from '../adapters/email.js';
import { formLimiter } from '../middleware/rateLimit.js';
import { verifySpamProtection } from '../middleware/turnstile.js';
import { Enquiry } from '../models/Enquiry.js';
import { generateReferenceId } from '../utils/reference.js';

export const enquiriesRouter = Router();

enquiriesRouter.post('/', formLimiter, async (req, res) => {
  const parsed = EnquirySchema.safeParse(req.body);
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
    res.status(400).json({ error: spamCheck.reason || 'Submission rejected.' });
    return;
  }

  const referenceId = generateReferenceId('NEX');

  // Persist to MongoDB BEFORE attempting email delivery so no lead is lost
  const created = await Enquiry.create({
    referenceId,
    fullName: data.fullName,
    email: data.email,
    phone: data.phone || undefined,
    company: data.company || undefined,
    service: data.service,
    budgetBand: data.budgetBand,
    timeline: data.timeline,
    projectDescription: data.projectDescription,
    preferredContact: data.preferredContact,
    source: data.source,
    estimateSnapshot: data.estimateSnapshot,
    status: 'new',
    emailDelivered: false,
  });

  const emailAdapter = createEmailAdapter();
  const emailResult = await emailAdapter.sendEnquiryNotifications({
    referenceId,
    fullName: data.fullName,
    email: data.email,
    phone: data.phone,
    company: data.company,
    service: data.service,
    budgetBand: data.budgetBand,
    timeline: data.timeline,
    projectDescription: data.projectDescription,
    preferredContact: data.preferredContact,
    estimateSummary: data.estimateSnapshot?.summary,
  });

  if (emailResult.delivered) {
    created.emailDelivered = true;
    await created.save();
  }

  res.status(201).json({
    referenceId,
    emailDelivered: emailResult.delivered,
    message: 'Enquiry saved successfully.',
  });
});
