import { z } from 'zod';

export const profileSchema = z.object({
  name: z.string().min(2).max(120).optional(),
  headline: z.string().min(4).max(240).optional(),
  bio: z.string().min(10).max(2000).optional(),
  avatar: z.string().url().or(z.literal('')).optional(),
  avatarPublicId: z.string().optional(),
  location: z.string().max(120).optional(),
  available: z.boolean().optional(),
  resumeUrl: z.string().url().or(z.literal('')).optional(),
  socials: z
    .object({
      github: z.string().url().or(z.literal('')).optional(),
      linkedin: z.string().url().or(z.literal('')).optional(),
      twitter: z.string().url().or(z.literal('')).optional(),
      email: z.string().email().or(z.literal('')).optional(),
    })
    .optional(),
});

export const contactMessageSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(120),
  email: z.string().trim().email('Valid email is required'),
  subject: z.string().trim().max(200).optional().default('Portfolio Inquiry'),
  projectType: z.string().trim().max(120).optional(),
  budget: z.string().trim().max(120).optional(),
  timeline: z.string().trim().max(120).optional(),
  message: z.string().trim().min(10, 'Message must be at least 10 characters').max(5000),
});
