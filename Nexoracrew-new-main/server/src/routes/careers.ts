import { Router } from 'express';
import { CareerApplicationSchema, formatZodFieldErrors } from '@nexoracrew/shared';
import { createEmailAdapter } from '../adapters/email.js';
import { createStorageAdapter } from '../adapters/storage.js';
import { formLimiter } from '../middleware/rateLimit.js';
import { verifySpamProtection } from '../middleware/turnstile.js';
import { resumeUpload } from '../middleware/upload.js';
import { JobApplication } from '../models/JobApplication.js';
import { generateReferenceId } from '../utils/reference.js';

export const careersRouter = Router();

careersRouter.post(
  '/apply',
  formLimiter,
  (req, res, next) => {
    resumeUpload.single('resume')(req, res, (err) => {
      if (err) {
        const msg = err instanceof Error ? err.message : 'Invalid file upload.';
        res.status(400).json({ error: msg, fieldErrors: { resume: msg } });
        return;
      }
      next();
    });
  },
  async (req, res) => {
    const parsed = CareerApplicationSchema.safeParse(req.body);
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
      res.status(400).json({ error: spamCheck.reason || 'Invalid submission.' });
      return;
    }

    let resumeFileKey: string | undefined;
    let resumeOriginalName: string | undefined;
    let resumeMimeType: string | undefined;
    let resumeSizeBytes: number | undefined;

    if (req.file) {
      try {
        const storage = createStorageAdapter();
        const stored = await storage.saveResume(req.file.buffer, req.file.mimetype);
        resumeFileKey = stored.fileKey;
        resumeOriginalName = req.file.originalname.slice(0, 120);
        resumeMimeType = stored.mimeType;
        resumeSizeBytes = stored.sizeBytes;
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Unable to store resume file.';
        res.status(400).json({ error: msg, fieldErrors: { resume: msg } });
        return;
      }
    }

    const referenceId = generateReferenceId('APP');
    await JobApplication.create({
      referenceId,
      fullName: data.fullName,
      email: data.email,
      phone: data.phone,
      roleSlug: data.roleSlug,
      roleTitle: data.roleTitle,
      portfolioUrl: data.portfolioUrl || undefined,
      coverNote: data.coverNote,
      resumeFileKey,
      resumeOriginalName,
      resumeMimeType,
      resumeSizeBytes,
      status: 'received',
    });

    const emailAdapter = createEmailAdapter();
    await emailAdapter.sendCareerAcknowledgement({
      referenceId,
      fullName: data.fullName,
      email: data.email,
      roleTitle: data.roleTitle,
    });

    res.status(201).json({
      referenceId,
      message: 'Application submitted successfully.',
    });
  }
);
