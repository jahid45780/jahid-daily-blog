import { assertRole, validateZod } from '../../middlewares/auth.js';
import { createPostSchema, updatePostSchema } from './validation.js';
import * as postService from './service.js';

export async function list(ctx) {
  const isAdminOrEditor = ctx.user && ['admin', 'editor'].includes(ctx.user.role);
  const includeDrafts = Boolean(isAdminOrEditor && ctx.query?.includeDrafts === 'true');
  const data = await postService.listPosts(ctx.query || {}, includeDrafts);
  return { status: 200, body: { success: true, data } };
}

export async function detail(ctx) {
  const isAdminOrEditor = ctx.user && ['admin', 'editor'].includes(ctx.user.role);
  const incrementView = ctx.query?.trackView !== 'false';
  const data = await postService.getPostBySlugOrId(ctx.params.slug, {
    allowDraft: isAdminOrEditor,
    incrementView,
  });
  return { status: 200, body: { success: true, data } };
}

export async function create(ctx) {
  assertRole(ctx.user, ['admin', 'editor']);
  const input = validateZod(createPostSchema, ctx.body);
  const post = await postService.createPost(input, ctx.user);
  return { status: 201, body: { success: true, data: post } };
}

export async function update(ctx) {
  assertRole(ctx.user, ['admin', 'editor']);
  const input = validateZod(updatePostSchema, ctx.body);
  const post = await postService.updatePost(ctx.params.id, input);
  return { status: 200, body: { success: true, data: post } };
}

export async function remove(ctx) {
  assertRole(ctx.user, ['admin', 'editor']);
  const data = await postService.deletePost(ctx.params.id);
  return { status: 200, body: { success: true, data } };
}
