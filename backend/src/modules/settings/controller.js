import { assertRole, checkRateLimit, validateZod } from '../../middlewares/auth.js';
import { updateSettingsSchema, contactInquirySchema } from './validation.js';
import * as settingsService from './service.js';

export async function get() {
  const settings = await settingsService.getPublicSettings();
  return { status: 200, body: { success: true, data: settings } };
}

export async function update(ctx) {
  assertRole(ctx.user, ['admin']);
  const input = validateZod(updateSettingsSchema, ctx.body);
  const settings = await settingsService.updateSettings(input);
  return { status: 200, body: { success: true, data: settings } };
}

export async function submitContact(ctx) {
  checkRateLimit(`contact:${ctx.ip}`, { max: 10, windowMs: 60_000 });
  const input = validateZod(contactInquirySchema, ctx.body);
  const inquiry = await settingsService.submitContactInquiry(input);
  return { status: 201, body: { success: true, data: inquiry } };
}

export async function listInquiries(ctx) {
  assertRole(ctx.user, ['admin']);
  const items = await settingsService.listContactInquiries();
  return { status: 200, body: { success: true, data: items } };
}
