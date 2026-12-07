import { assertRole, validateZod } from '../../middlewares/auth.js';
import { createTagSchema, updateTagSchema } from './validation.js';
import * as tagService from './service.js';

export async function list() {
  const items = await tagService.listTags();
  return { status: 200, body: { success: true, data: items } };
}

export async function create(ctx) {
  assertRole(ctx.user, ['admin', 'editor']);
  const input = validateZod(createTagSchema, ctx.body);
  const item = await tagService.createTag(input);
  return { status: 201, body: { success: true, data: item } };
}

export async function update(ctx) {
  assertRole(ctx.user, ['admin', 'editor']);
  const input = validateZod(updateTagSchema, ctx.body);
  const item = await tagService.updateTag(ctx.params.id, input);
  return { status: 200, body: { success: true, data: item } };
}

export async function remove(ctx) {
  assertRole(ctx.user, ['admin']);
  const data = await tagService.deleteTag(ctx.params.id);
  return { status: 200, body: { success: true, data } };
}
