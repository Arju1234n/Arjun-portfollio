import { Resend } from 'resend';
import { env } from './env';

/**
 * Configured Resend client instance when a valid API key is set, otherwise null.
 */
export const resendClient =
  env.RESEND_API_KEY && !env.RESEND_API_KEY.startsWith('re_your')
    ? new Resend(env.RESEND_API_KEY)
    : null;
