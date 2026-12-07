import { validateZod } from '../../middlewares/auth.js';
import { toggleBookmarkSchema } from './validation.js';
import * as bookmarkService from './service.js';

export async function list(ctx) {
  const items = await bookmarkService.listBookmarks({
    user: ctx.user,
    visitorKey: ctx.query?.visitorKey || '',
  });
  return { status: 200, body: { success: true, data: items } };
}

export async function toggle(ctx) {
  const input = validateZod(toggleBookmarkSchema, ctx.body);
  const data = await bookmarkService.toggleBookmark(input, ctx.user);
  return { status: 200, body: { success: true, data } };
}
