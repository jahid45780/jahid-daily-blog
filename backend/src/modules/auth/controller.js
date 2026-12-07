import { validateZod, checkRateLimit, verifySameOriginRequest } from '../../middlewares/auth.js';
import { registerSchema, loginSchema, claimAdminSchema } from './validation.js';
import * as authService from './service.js';
import { AppError } from '../../utils/AppError.js';

export async function setupStatus(_ctx) {
  const status = await authService.getSetupStatus();
  return { status: 200, body: { success: true, data: status } };
}

export async function claimAdmin(ctx) {
  checkRateLimit(`auth:claim:${ctx.ip}`, { max: 10, windowMs: 60_000 });
  const input = validateZod(claimAdminSchema, ctx.body);
  const result = await authService.claimInitialAdmin(input);
  return {
    status: 201,
    body: { success: true, data: { user: result.user, accessToken: result.accessToken } },
    refreshToken: result.refreshToken,
  };
}

export async function register(ctx) {
  checkRateLimit(`auth:reg:${ctx.ip}`, { max: 20, windowMs: 60_000 });
  const input = validateZod(registerSchema, ctx.body);
  const result = await authService.registerUser(input);
  return {
    status: 201,
    body: { success: true, data: { user: result.user, accessToken: result.accessToken } },
    refreshToken: result.refreshToken,
  };
}

export async function login(ctx) {
  checkRateLimit(`auth:login:${ctx.ip}`, { max: 25, windowMs: 60_000 });
  const input = validateZod(loginSchema, ctx.body);
  const result = await authService.loginUser(input);
  return {
    status: 200,
    body: { success: true, data: { user: result.user, accessToken: result.accessToken } },
    refreshToken: result.refreshToken,
  };
}

export async function refresh(ctx) {
  if (!verifySameOriginRequest(ctx.headers)) {
    throw new AppError('Invalid request origin.', 403);
  }
  const result = await authService.refreshSession(ctx.refreshToken);
  return {
    status: 200,
    body: { success: true, data: { user: result.user, accessToken: result.accessToken } },
    refreshToken: result.refreshToken,
  };
}

export async function logout(ctx) {
  if (!verifySameOriginRequest(ctx.headers)) {
    throw new AppError('Invalid request origin.', 403);
  }
  return {
    status: 200,
    body: { success: true, message: 'Signed out successfully.' },
    clearRefreshToken: true,
  };
}

export async function me(ctx) {
  return {
    status: 200,
    body: { success: true, data: { user: ctx.user } },
  };
}
