import { assertRole, validateZod } from '../../middlewares/auth.js';
import { updateUserSchema } from './validation.js';
import * as usersService from './service.js';

export async function list(ctx) {
  assertRole(ctx.user, ['admin']);
  const data = await usersService.listUsers({
    page: ctx.query?.page || 1,
    limit: ctx.query?.limit || 25,
    search: ctx.query?.search || '',
  });
  return { status: 200, body: { success: true, data } };
}

export async function update(ctx) {
  assertRole(ctx.user, ['admin']);
  const input = validateZod(updateUserSchema, ctx.body);
  const user = await usersService.updateUser(ctx.params.id, input, ctx.user);
  return { status: 200, body: { success: true, data: user } };
}

export async function remove(ctx) {
  assertRole(ctx.user, ['admin']);
  const data = await usersService.deleteUser(ctx.params.id, ctx.user);
  return { status: 200, body: { success: true, data } };
}
