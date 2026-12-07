import { z } from 'zod';

export const updateUserSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  bio: z.string().max(500).optional(),
  avatarUrl: z.string().max(500).optional(),
  role: z.enum(['admin', 'editor', 'reader']).optional(),
  isActive: z.boolean().optional(),
});
