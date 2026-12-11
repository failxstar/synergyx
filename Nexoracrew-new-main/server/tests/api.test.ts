import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { BUDGET_BANDS, DEFAULT_PRICING_RULES, TIMELINES } from '@synergyx/shared';

process.env.NODE_ENV = 'test';

import { createApp } from '../src/app.js';
import { ensureSeededDefaults } from '../src/db/connect.js';
import { AdminUser } from '../src/models/AdminUser.js';

let mongod: MongoMemoryServer;
const app = createApp();

describe('SynergyX API integration tests', () => {
  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    await mongoose.connect(mongod.getUri());
    await ensureSeededDefaults();

    const adminHash = await bcrypt.hash('AdminPass!2026', 10);
    await AdminUser.create({
      email: 'admin@synergyx.test',
      name: 'Test Admin',
      passwordHash: adminHash,
      role: 'admin',
    });

    const clientHash = await bcrypt.hash('ClientPass!2026', 10);
    await AdminUser.create({
      email: 'client@synergyx.test',
      name: 'Test Client',
      passwordHash: clientHash,
      role: 'client',
    });
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongod.stop();
  });

  it('GET /api/health returns healthy DB status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(res.body.dbConnected).toBe(true);
  });

  it('POST /api/enquiries validates, blocks honeypot, and persists valid enquiry', async () => {
    const bad = await request(app).post('/api/enquiries').send({ fullName: 'X' });
    expect(bad.status).toBe(400);
    expect(bad.body.fieldErrors).toBeDefined();

    const spam = await request(app).post('/api/enquiries').send({
      fullName: 'Bot User',
      email: 'bot@example.com',
      service: 'AI Automation & Assistants',
      budgetBand: BUDGET_BANDS[0],
      timeline: TIMELINES[0],
      projectDescription: 'Automated spam test message longer than ten chars.',
      preferredContact: 'Email',
      honeypot: 'http://spam.example',
    });
    expect(spam.status).toBe(400);

    const good = await request(app).post('/api/enquiries').send({
      fullName: 'Priya Sharma',
      email: 'priya@example.com',
      company: 'Trichy Tech',
      service: 'Web & Mobile Development',
      budgetBand: BUDGET_BANDS[1],
      timeline: TIMELINES[1],
      projectDescription: 'Looking to build an automated portal for 200 internal staff.',
      preferredContact: 'Email',
    });
    expect(good.status).toBe(201);
    expect(good.body.referenceId).toMatch(/^SYN-\d{8}-[A-F0-9]{6}$/);
  });

  it('GET /api/pricing returns seeded pricing rules', async () => {
    const res = await request(app).get('/api/pricing');
    expect(res.status).toBe(200);
    expect(res.body.rules.inrPerUsd).toBe(DEFAULT_PRICING_RULES.inrPerUsd);
  });

  it('POST /api/ai/chat handles valid messages with graceful fallback when Gemini key unset', async () => {
    const bad = await request(app).post('/api/ai/chat').send({ message: '' });
    expect(bad.status).toBe(400);

    const res = await request(app).post('/api/ai/chat').send({
      message: 'What services do you offer?',
      history: [],
    });
    expect(res.status).toBe(200);
    expect(typeof res.body.reply).toBe('string');
  });

  it('POST /api/careers/apply accepts PDF resume and rejects spoofed non-PDF files', async () => {
    const spoofed = await request(app)
      .post('/api/careers/apply')
      .field('fullName', 'Karthik R')
      .field('email', 'karthik@example.com')
      .field('phone', '+91 9000012345')
      .field('roleSlug', 'developer-intern')
      .field('roleTitle', 'Full-Stack Developer Intern')
      .field('coverNote', 'Built several full-stack React and Express projects in college.')
      .attach('resume', Buffer.from('NOT_A_REAL_PDF_CONTENT'), {
        filename: 'fake.pdf',
        contentType: 'application/pdf',
      });

    expect(spoofed.status).toBe(400);

    const validPdf = Buffer.from('%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF');
    const ok = await request(app)
      .post('/api/careers/apply')
      .field('fullName', 'Karthik R')
      .field('email', 'karthik@example.com')
      .field('phone', '+91 9000012345')
      .field('roleSlug', 'developer-intern')
      .field('roleTitle', 'Full-Stack Developer Intern')
      .field('coverNote', 'Built several full-stack React and Express projects in college.')
      .attach('resume', validPdf, {
        filename: '../../evil.pdf',
        contentType: 'application/pdf',
      });

    expect(ok.status).toBe(201);
    expect(ok.body.referenceId).toMatch(/^APP-\d{8}-[A-F0-9]{6}$/);
  });

  it('POST /api/community/register saves upcoming event registrations and rejects past events', async () => {
    const past = await request(app).post('/api/community/register').send({
      eventId: 'synergyx-launch-event-2025',
      fullName: 'Meera V',
      email: 'meera@example.com',
    });
    expect(past.status).toBe(400);

    const active = await request(app).post('/api/community/register').send({
      eventId: 'synergyx-builder-cohort',
      fullName: 'Meera V',
      email: 'meera@example.com',
      organization: 'JJ College',
      role: 'Developer',
    });
    expect(active.status).toBe(201);
    expect(active.body.referenceId).toMatch(/^EVT-\d{8}-[A-F0-9]{6}$/);
  });

  it('Enforces admin RBAC, refresh token rotation, and admin CRUD routes', async () => {
    const unauth = await request(app).get('/api/admin/overview');
    expect(unauth.status).toBe(401);

    // Client role rejected on admin routes
    const clientAgent = request.agent(app);
    await clientAgent
      .post('/api/auth/login')
      .send({ email: 'client@synergyx.test', password: 'ClientPass!2026' })
      .expect(200);
    const forbidden = await clientAgent.get('/api/admin/overview');
    expect(forbidden.status).toBe(403);

    // Client portal scaffold accessible to client user
    const portalRes = await clientAgent.get('/api/portal/overview');
    expect(portalRes.status).toBe(200);
    expect(portalRes.body.scaffold).toBe(true);

    // Admin login + refresh rotation + management
    const adminAgent = request.agent(app);
    const login = await adminAgent
      .post('/api/auth/login')
      .send({ email: 'admin@synergyx.test', password: 'AdminPass!2026' });
    expect(login.status).toBe(200);
    expect(login.body.user.role).toBe('admin');

    const overview = await adminAgent.get('/api/admin/overview');
    expect(overview.status).toBe(200);
    expect(overview.body.counts.totalEnquiries).toBeGreaterThanOrEqual(1);
    expect(overview.body.counts.totalApplications).toBeGreaterThanOrEqual(1);

    const listEnq = await adminAgent.get('/api/admin/enquiries');
    expect(listEnq.status).toBe(200);
    const firstId = listEnq.body.enquiries[0]._id;

    const patchEnq = await adminAgent
      .patch(`/api/admin/enquiries/${firstId}`)
      .send({ status: 'reviewing', notes: 'Called client' });
    expect(patchEnq.status).toBe(200);
    expect(patchEnq.body.enquiry.status).toBe('reviewing');

    const listApps = await adminAgent.get('/api/admin/applications');
    const appId = listApps.body.applications[0]._id;
    const resumeRes = await adminAgent.get(`/api/admin/applications/${appId}/resume`);
    expect(resumeRes.status).toBe(200);

    // Refresh token rotation
    const refreshed = await adminAgent.post('/api/auth/refresh');
    expect(refreshed.status).toBe(200);

    const updatedPricing = { ...DEFAULT_PRICING_RULES, inrPerUsd: 88 };
    const putPricing = await adminAgent.put('/api/admin/pricing').send({ rules: updatedPricing });
    expect(putPricing.status).toBe(200);
    expect(putPricing.body.rules.inrPerUsd).toBe(88);
  });
});
