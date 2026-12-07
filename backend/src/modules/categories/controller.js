import { assertRole, validateZod } from '../../middlewares/auth.js';
import { createCategorySchema, updateCategorySchema } from './validation.js';
import * as categoryService from './service.js';

export async function list() {
  const items = await categoryService.listCategories();
  return { status: 200, body: { success: true, data: items } };
}

export async function create(ctx) {
  assertRole(ctx.user, ['admin', 'editor']);
  const input = validateZod(createCategorySchema, ctx.body);
  const item = await categoryService.createCategory(input);
  return { status: 201, body: { success: true, data: item } };
}

export async function update(ctx) {
  assertRole(ctx.user, ['admin', 'editor']);
  const input = validateZod(updateCategorySchema, ctx.body);
  const item = await categoryService.updateCategory(ctx.params.id, input);
  return { status: 200, body: { success: true, data: item } };
}

export async function remove(ctx) {
  assertRole(ctx.user, ['admin']);
  const data = await categoryService.deleteCategory(ctx.params.id);
  return { status: 200, body: { success: true, data } };
}
