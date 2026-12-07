import { z } from 'zod';

export const subscribeNewsletterSchema = z.object({
  email: z.string().email('Please enter a valid email address.'),
  name: z.string().max(100).optional().default(''),
});

export const updateSubscriberSchema = z.object({
  status: z.enum(['subscribed', 'unsubscribed']),
});
