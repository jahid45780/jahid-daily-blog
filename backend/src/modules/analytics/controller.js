import { assertRole } from '../../middlewares/auth.js';
import * as analyticsService from './service.js';

export async function overview(ctx) {
  assertRole(ctx.user, ['admin', 'editor']);
  const data = await analyticsService.getDashboardAnalytics();
  return { status: 200, body: { success: true, data } };
}
