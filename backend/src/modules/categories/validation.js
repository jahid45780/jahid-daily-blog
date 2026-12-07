import { z } from 'zod';

export const createCategorySchema = z.object({
  name: z.string().min(2).max(80),
  nameBn: z.string().max(120).optional().default(''),
  slug: z.string().min(2).max(100).optional(),
  description: z.string().max(300).optional().default(''),
  descriptionBn: z.string().max(400).optional().default(''),
  coverImage: z.string().max(500).optional().default(''),
  featured: z.boolean().optional().default(false),
  order: z.number().int().min(0).optional().default(0),
});

export const updateCategorySchema = createCategorySchema.partial();
