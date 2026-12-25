import { z } from 'zod';
import dotenv from 'dotenv';

dotenv.config();

const trimmedDefault = (fallback: string) =>
  z.preprocess(
    (val) => {
      if (typeof val !== 'string') return val;
      const trimmed = val.trim();
      return trimmed === '' ? undefined : trimmed;
    },
    z.string().default(fallback),
  );

const envSchema = z.object({
  PORT: trimmedDefault('4000'),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  MONGODB_URI: z.string().trim().min(1),
  JWT_ACCESS_SECRET: z.string().trim().min(1),
  JWT_REFRESH_SECRET: z.string().trim().min(1),
  JWT_ACCESS_EXPIRES_IN: trimmedDefault('15m'),
  JWT_REFRESH_EXPIRES_IN: trimmedDefault('7d'),
  ADMIN_NAME: trimmedDefault('Arjun Gond'),
  ADMIN_EMAIL: z.string().trim().email(),
  ADMIN_PASSWORD: z.string().min(8),
  CLOUDINARY_CLOUD_NAME: z.string().trim().optional().default(''),
  CLOUDINARY_API_KEY: z.string().trim().optional().default(''),
  CLOUDINARY_API_SECRET: z.string().trim().optional().default(''),
  RESEND_API_KEY: z.string().trim().optional().default(''),
  EMAIL_FROM: trimmedDefault('Portfolio <noreply@arjunos.dev>'),
  ADMIN_EMAIL_NOTIFY: z.string().trim().email().or(z.literal('')).default(''),
  CORS_ORIGINS: trimmedDefault('http://localhost:3000,http://localhost:5173'),
  FRONTEND_URL: trimmedDefault('http://localhost:3000'),
  ADMIN_URL: trimmedDefault('http://localhost:5173'),
  REVALIDATE_SECRET: z.string().trim().optional().default(''),
  RATE_LIMIT_WINDOW_MS: trimmedDefault('900000'),
  RATE_LIMIT_MAX: trimmedDefault('500'),
  CONTACT_RATE_LIMIT_MAX: trimmedDefault('5'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('❌  Invalid environment variables:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;
export type Env = typeof env;
