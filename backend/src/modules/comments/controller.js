import { assertRole, checkRateLimit, validateZod } from '../../middlewares/auth.js';
import { createCommentSchema, updateCommentStatusSchema } from './validation.js';
import * as commentService from './service.js';

export async function list(ctx) {
  const isAdmin = ctx.user && ['admin', 'editor'].includes(ctx.user.role);
  const includeAll = Boolean(isAdmin && ctx.query?.all === 'true');
  const items = await commentService.listComments({
    postId: ctx.query?.postId,
    status: ctx.query?.status,
    includeAll,
  });
  return { status: 200, body: { success: true, data: items } };
}

export async function create(ctx) {
  checkRateLimit(`comment:${ctx.ip}`, { max: 20, windowMs: 60_000 });
  const input = validateZod(createCommentSchema, ctx.body);
  const comment = await commentService.createComment(input, ctx.user);
  return { status: 201, body: { success: true, data: comment } };
}

export async function updateStatus(ctx) {
  assertRole(ctx.user, ['admin', 'editor']);
  const input = validateZod(updateCommentStatusSchema, ctx.body);
  const updated = await commentService.updateCommentStatus(ctx.params.id, input.status);
  return { status: 200, body: { success: true, data: updated } };
}

export async function remove(ctx) {
  assertRole(ctx.user, ['admin', 'editor']);
  const data = await commentService.deleteComment(ctx.params.id);
  return { status: 200, body: { success: true, data } };
}
