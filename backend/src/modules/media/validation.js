import { z } from 'zod';

export const createMediaMetaSchema = z.object({
  title: z.string().min(1).max(180),
  titleBn: z.string().max(220).optional().default(''),
  caption: z.string().max(500).optional().default(''),
  captionBn: z.string().max(700).optional().default(''),
  altText: z.string().max(200).optional().default(''),
  altTextBn: z.string().max(260).optional().default(''),
  category: z.string().nullable().optional().default(null),
  tags: z.array(z.string()).optional().default([]),
  featured: z.boolean().optional().default(false),
});

export const updateMediaSchema = createMediaMetaSchema.partial();
