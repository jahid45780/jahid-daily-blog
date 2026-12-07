import { z } from 'zod';

export const toggleLikeSchema = z.object({
  postId: z.string().min(1),
  visitorKey: z.string().max(120).optional().default(''),
});
