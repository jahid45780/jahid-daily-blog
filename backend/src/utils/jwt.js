import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AppError } from './AppError.js';

export function signAccessToken(user) {
  return jwt.sign(
    {
      sub: String(user._id || user.id),
      email: user.email,
      role: user.role,
      name: user.name,
    },
    env.jwtAccessSecret,
    { expiresIn: '2h' }
  );
}

export function signRefreshToken(user) {
  return jwt.sign(
    {
      sub: String(user._id || user.id),
      type: 'refresh',
    },
    env.jwtRefreshSecret,
    { expiresIn: '7d' }
  );
}

export function verifyAccessToken(token) {
  try {
    return jwt.verify(token, env.jwtAccessSecret);
  } catch {
    throw new AppError('Invalid or expired access token.', 401);
  }
}

export function verifyRefreshToken(token) {
  try {
    return jwt.verify(token, env.jwtRefreshSecret);
  } catch {
    throw new AppError('Invalid or expired refresh token.', 401);
  }
}
