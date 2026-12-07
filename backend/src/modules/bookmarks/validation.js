import { z } from 'zod';

export const toggleBookmarkSchema = z.object({
  postId: z.string().min(1),
  visitorKey: z.string().max(120).optional().default(''),
});
