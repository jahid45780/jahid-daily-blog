import { assertRole, checkRateLimit, validateZod } from '../../middlewares/auth.js';
import { subscribeNewsletterSchema, updateSubscriberSchema } from './validation.js';
import * as newsletterService from './service.js';

export async function subscribe(ctx) {
  checkRateLimit(`newsletter:${ctx.ip}`, { max: 15, windowMs: 60_000 });
  const input = validateZod(subscribeNewsletterSchema, ctx.body);
  const data = await newsletterService.subscribe(input);
  return { status: 201, body: { success: true, data } };
}

export async function list(ctx) {
  assertRole(ctx.user, ['admin']);
  const items = await newsletterService.listSubscribers();
  return { status: 200, body: { success: true, data: items } };
}

export async function update(ctx) {
  assertRole(ctx.user, ['admin']);
  const input = validateZod(updateSubscriberSchema, ctx.body);
  const item = await newsletterService.updateSubscriber(ctx.params.id, input);
  return { status: 200, body: { success: true, data: item } };
}

export async function remove(ctx) {
  assertRole(ctx.user, ['admin']);
  const data = await newsletterService.deleteSubscriber(ctx.params.id);
  return { status: 200, body: { success: true, data } };
}
