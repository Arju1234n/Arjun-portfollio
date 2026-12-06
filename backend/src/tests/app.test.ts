import request from 'supertest';
import mongoose from 'mongoose';

// Ensure required env vars exist for module initialization in test mode
process.env.NODE_ENV = 'test';
process.env.MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/arjunos_test';
process.env.JWT_ACCESS_SECRET = process.env.JWT_ACCESS_SECRET || 'test-access-secret-min-32-chars-long';
process.env.JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'test-refresh-secret-min-32-chars-long';
process.env.ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@arjunos.dev';
process.env.ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Admin@123456';
process.env.CLOUDINARY_CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME || 'your-cloud-name';
process.env.CLOUDINARY_API_KEY = process.env.CLOUDINARY_API_KEY || 'test-key';
process.env.CLOUDINARY_API_SECRET = process.env.CLOUDINARY_API_SECRET || 'test-secret';
process.env.RESEND_API_KEY = process.env.RESEND_API_KEY || 're_your_test_key';
process.env.ADMIN_EMAIL_NOTIFY = process.env.ADMIN_EMAIL_NOTIFY || 'admin@arjunos.dev';

import app from '../app';
import { contactMessageSchema, profileSchema } from '../validators/schemas';

describe('Backend API & Validators', () => {
  afterAll(async () => {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  });

  it('returns 503 degraded health when MongoDB is disconnected', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(503);
    expect(res.body.status).toBe('degraded');
    expect(res.body.database).toBe('disconnected');
  });

  it('returns 404 JSON on unknown routes outside /api/v1', async () => {
    const res = await request(app).get('/unknown-route');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });

  it('rejects invalid contact submissions with 400 validation errors', async () => {
    const res = await request(app).post('/api/v1/contact').send({
      name: 'A',
      email: 'not-an-email',
      message: 'short',
    });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('requires authentication on protected admin endpoints', async () => {
    const [createProj, settings, messages] = await Promise.all([
      request(app).post('/api/v1/projects').send({ title: 'Test' }),
      request(app).get('/api/v1/settings'),
      request(app).get('/api/v1/messages'),
    ]);

    expect(createProj.status).toBe(401);
    expect(settings.status).toBe(401);
    expect(messages.status).toBe(401);
  });

  it('validates contactMessageSchema and profileSchema accurately', () => {
    const okContact = contactMessageSchema.safeParse({
      name: 'Arjun',
      email: 'client@example.com',
      subject: 'SaaS MVP',
      projectType: 'Full-Stack Web Development',
      budget: '₹25,000 – ₹75,000',
      timeline: '2–4 Weeks',
      message: 'Looking to build an AI-enabled Next.js web application.',
    });
    expect(okContact.success).toBe(true);

    const badProfile = profileSchema.safeParse({
      name: 'A',
      socials: { github: 'not-a-url' },
    });
    expect(badProfile.success).toBe(false);
  });
});
