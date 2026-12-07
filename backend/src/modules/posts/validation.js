import { z } from 'zod';

const galleryItemSchema = z.object({
  url: z.string().min(1),
  caption: z.string().max(300).optional().default(''),
  captionBn: z.string().max(400).optional().default(''),
  alt: z.string().max(200).optional().default(''),
  altBn: z.string().max(260).optional().default(''),
});

export const createPostSchema = z.object({
  title: z.string().min(2).max(200),
  titleBn: z.string().max(240).optional().default(''),
  slug: z.string().min(2).max(220).optional(),
  excerpt: z.string().max(500).optional().default(''),
  excerptBn: z.string().max(700).optional().default(''),
  content: z.string().optional().default(''),
  contentBn: z.string().optional().default(''),
  type: z.enum(['article', 'photo', 'gallery', 'video']).optional().default('article'),
  status: z.enum(['draft', 'published', 'scheduled']).optional().default('draft'),
  featured: z.boolean().optional().default(false),
  trending: z.boolean().optional().default(false),
  coverImage: z.string().max(1000).optional().default(''),
  galleryImages: z.array(galleryItemSchema).optional().default([]),
  videoUrl: z.string().max(1000).optional().default(''),
  videoThumbnail: z.string().max(1000).optional().default(''),
  videoDuration: z.string().max(30).optional().default(''),
  category: z.string().nullable().optional().default(null),
  tags: z.array(z.string()).optional().default([]),
  authorName: z.string().max(100).optional().default('Jahid Hasan'),
  seoTitle: z.string().max(160).optional().default(''),
  seoTitleBn: z.string().max(200).optional().default(''),
  seoDescription: z.string().max(320).optional().default(''),
  seoDescriptionBn: z.string().max(400).optional().default(''),
  scheduledAt: z.string().nullable().optional().default(null),
});

export const updatePostSchema = createPostSchema.partial();
