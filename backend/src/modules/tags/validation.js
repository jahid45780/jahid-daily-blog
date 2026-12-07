import { z } from 'zod';

export const createTagSchema = z.object({
  name: z.string().min(2).max(60),
  nameBn: z.string().max(90).optional().default(''),
  slug: z.string().min(2).max(80).optional(),
});

export const updateTagSchema = createTagSchema.partial();
