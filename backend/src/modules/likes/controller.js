import { validateZod } from '../../middlewares/auth.js';
import { toggleLikeSchema } from './validation.js';
import * as likeService from './service.js';

export async function status(ctx) {
  const data = await likeService.getLikeStatus({
    postId: ctx.query?.postId,
    user: ctx.user,
    visitorKey: ctx.query?.visitorKey || '',
  });
  return { status: 200, body: { success: true, data } };
}

export async function toggle(ctx) {
  const input = validateZod(toggleLikeSchema, ctx.body);
  const data = await likeService.toggleLike(input, ctx.user);
  return { status: 200, body: { success: true, data } };
}
