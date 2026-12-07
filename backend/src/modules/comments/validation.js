import { z } from 'zod';

export const createCommentSchema = z.object({
  postId: z.string().min(1),
  authorName: z.string().min(2).max(80).optional(),
  authorEmail: z.string().email().optional().or(z.literal('')),
  body: z.string().min(2).max(2000),
});

export const updateCommentStatusSchema = z.object({
  status: z.enum(['approved', 'pending', 'flagged']),
});
