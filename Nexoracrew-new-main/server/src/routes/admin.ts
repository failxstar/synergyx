import { Router } from 'express';
import {
  ApplicationAdminUpdateSchema,
  APPLICATION_STATUSES,
  EnquiryAdminUpdateSchema,
  ENQUIRY_STATUSES,
  formatZodFieldErrors,
  PricingRulesSchema,
} from '@nexoracrew/shared';
import { createStorageAdapter } from '../adapters/storage.js';
import { requireAuth, requireRole, type AuthenticatedRequest } from '../middleware/auth.js';
import { EventRegistration } from '../models/Community.js';
import { Enquiry } from '../models/Enquiry.js';
import { JobApplication } from '../models/JobApplication.js';
import { PricingConfig } from '../models/PricingConfig.js';

export const adminRouter = Router();

// Every admin route requires authenticated admin role
adminRouter.use(requireAuth, requireRole('admin'));

adminRouter.get('/overview', async (_req, res) => {
  const [
    totalEnquiries,
    newEnquiries,
    totalApplications,
    receivedApplications,
    totalEventRegistrations,
  ] = await Promise.all([
    Enquiry.countDocuments(),
    Enquiry.countDocuments({ status: 'new' }),
    JobApplication.countDocuments(),
    JobApplication.countDocuments({ status: 'received' }),
    EventRegistration.countDocuments(),
  ]);

  res.json({
    counts: {
      totalEnquiries,
      newEnquiries,
      totalApplications,
      receivedApplications,
      totalEventRegistrations,
    },
  });
});

function parseEnumParam<T extends string>(raw: unknown, allowed: readonly T[]): T | undefined {
  return typeof raw === 'string' && (allowed as readonly string[]).includes(raw)
    ? (raw as T)
    : undefined;
}

adminRouter.get('/enquiries', async (req, res) => {
  const status = parseEnumParam(req.query.status, ENQUIRY_STATUSES);
  const filter = status ? { status } : {};

  const enquiries = await Enquiry.find(filter).sort({ createdAt: -1 }).limit(100).lean();
  res.json({ enquiries });
});

adminRouter.get('/enquiries/:id', async (req, res) => {
  const enquiry = await Enquiry.findById(req.params.id).lean();
  if (!enquiry) {
    res.status(404).json({ error: 'Enquiry not found.' });
    return;
  }
  res.json({ enquiry });
});

adminRouter.patch('/enquiries/:id', async (req, res) => {
  const parsed = EnquiryAdminUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: 'Invalid enquiry update payload.',
      fieldErrors: formatZodFieldErrors(parsed.error),
    });
    return;
  }

  const updated = await Enquiry.findByIdAndUpdate(
    req.params.id,
    {
      status: parsed.data.status,
      ...(parsed.data.notes !== undefined ? { notes: parsed.data.notes } : {}),
    },
    { returnDocument: 'after' }
  ).lean();

  if (!updated) {
    res.status(404).json({ error: 'Enquiry not found.' });
    return;
  }
  res.json({ enquiry: updated });
});

adminRouter.get('/applications', async (req, res) => {
  const status = parseEnumParam(req.query.status, APPLICATION_STATUSES);
  const filter = status ? { status } : {};

  const applications = await JobApplication.find(filter).sort({ createdAt: -1 }).limit(100).lean();
  res.json({ applications });
});

adminRouter.get('/applications/:id', async (req, res) => {
  const application = await JobApplication.findById(req.params.id).lean();
  if (!application) {
    res.status(404).json({ error: 'Application not found.' });
    return;
  }
  res.json({ application });
});

adminRouter.patch('/applications/:id', async (req, res) => {
  const parsed = ApplicationAdminUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: 'Invalid application update payload.',
      fieldErrors: formatZodFieldErrors(parsed.error),
    });
    return;
  }

  const updated = await JobApplication.findByIdAndUpdate(
    req.params.id,
    {
      status: parsed.data.status,
      ...(parsed.data.notes !== undefined ? { notes: parsed.data.notes } : {}),
    },
    { returnDocument: 'after' }
  ).lean();

  if (!updated) {
    res.status(404).json({ error: 'Application not found.' });
    return;
  }
  res.json({ application: updated });
});

adminRouter.get('/applications/:id/resume', async (req, res) => {
  const application = await JobApplication.findById(req.params.id).lean();
  if (!application || !application.resumeFileKey) {
    res.status(404).json({ error: 'Resume not found for this application.' });
    return;
  }

  try {
    const storage = createStorageAdapter();
    const buffer = await storage.readResume(application.resumeFileKey);
    const safeDownloadName = (application.resumeOriginalName || 'resume.pdf').replace(
      /[^a-zA-Z0-9._-]/g,
      '_'
    );

    res.setHeader('Content-Type', application.resumeMimeType || 'application/octet-stream');
    res.setHeader('Content-Disposition', `attachment; filename="${safeDownloadName}"`);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.send(buffer);
  } catch {
    res.status(404).json({ error: 'Stored resume could not be retrieved.' });
  }
});

adminRouter.put('/pricing', async (req: AuthenticatedRequest, res) => {
  const parsed = PricingRulesSchema.safeParse(req.body?.rules ?? req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: 'Invalid pricing rules structure.',
      fieldErrors: formatZodFieldErrors(parsed.error),
    });
    return;
  }

  const updated = await PricingConfig.findOneAndUpdate(
    { key: 'default' },
    {
      key: 'default',
      rules: parsed.data,
      updatedBy: req.auth?.email || 'admin',
    },
    { upsert: true, returnDocument: 'after' }
  ).lean();

  res.json({ rules: updated?.rules, updatedAt: updated?.updatedAt });
});
