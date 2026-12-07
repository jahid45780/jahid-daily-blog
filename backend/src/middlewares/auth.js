import { verifyAccessToken } from '../utils/jwt.js';
import { AppError } from '../utils/AppError.js';
import { User } from '../modules/users/model.js';

const rateStore = globalThis.__meridianRateStore || (globalThis.__meridianRateStore = new Map());

export function checkRateLimit(key, { max = 60, windowMs = 60_000 } = {}) {
  const now = Date.now();
  const entry = rateStore.get(key) || { count: 0, resetAt: now + windowMs };
  if (now > entry.resetAt) {
    entry.count = 0;
    entry.resetAt = now + windowMs;
  }
  entry.count += 1;
  rateStore.set(key, entry);
  if (entry.count > max) {
    throw new AppError('Too many requests. Please wait a moment and try again.', 429);
  }
}

export async function authenticateToken(authHeader) {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new AppError('Authentication required.', 401);
  }
  const token = authHeader.slice(7).trim();
  const payload = verifyAccessToken(token);
  const user = await User.findById(payload.sub).select('-passwordHash');
  if (!user || user.isActive === false) {
    throw new AppError('User account not found or disabled.', 401);
  }
  return user;
}

export async function optionalAuthenticateToken(authHeader) {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  try {
    return await authenticateToken(authHeader);
  } catch {
    return null;
  }
}

export function assertRole(user, allowedRoles = ['admin']) {
  if (!user || !allowedRoles.includes(user.role)) {
    throw new AppError('You do not have permission to perform this action.', 403);
  }
}

export function verifySameOriginRequest(headers) {
  const origin = headers.get?.('origin') || headers.origin || '';
  const host = headers.get?.('x-forwarded-host') || headers.get?.('host') || headers['x-forwarded-host'] || headers.host || '';
  const requestedWith = headers.get?.('x-requested-with') || headers['x-requested-with'] || '';
  if (requestedWith === 'MeridianClient') return true;
  if (!origin) return true;
  try {
    const parsedOrigin = new URL(origin);
    if (host && parsedOrigin.host === host) return true;
  } catch {
    return false;
  }
  return false;
}

export function validateZod(schema, data) {
  const result = schema.safeParse(data);
  if (!result.success) {
    const firstIssue = result.error.issues?.[0];
    const message = firstIssue
      ? `${firstIssue.path?.length ? firstIssue.path.join('.') + ': ' : ''}${firstIssue.message}`
      : 'Validation failed.';
    throw new AppError(message, 400, result.error.flatten());
  }
  return result.data;
}

// Express middleware adapters for standalone Express server
export function expressRequireAuth(req, _res, next) {
  authenticateToken(req.headers.authorization)
    .then((user) => {
      req.user = user;
      next();
    })
    .catch(next);
}

export function expressRequireRole(...roles) {
  return (req, _res, next) => {
    try {
      assertRole(req.user, roles);
      next();
    } catch (err) {
      next(err);
    }
  };
}
