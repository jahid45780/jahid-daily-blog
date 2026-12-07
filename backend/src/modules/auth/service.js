import bcrypt from 'bcryptjs';
import { User } from '../users/model.js';
import { env } from '../../config/env.js';
import { AppError } from '../../utils/AppError.js';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../../utils/jwt.js';
import { ensureSeeded } from '../../utils/seed.js';

function sanitizeUser(user) {
  if (!user) return null;
  return {
    _id: String(user._id || user.id),
    name: user.name,
    email: user.email,
    role: user.role,
    bio: user.bio || '',
    avatarUrl: user.avatarUrl || '',
    isActive: user.isActive !== false,
    lastLoginAt: user.lastLoginAt || null,
    createdAt: user.createdAt,
  };
}

export async function getSetupStatus() {
  await ensureSeeded();
  const adminCount = await User.countDocuments({ role: 'admin' });
  const envAdminConfigured = Boolean(env.adminEmail && env.adminPassword);
  return {
    adminClaimed: adminCount > 0 || envAdminConfigured,
    envAdminConfigured,
  };
}

export async function claimInitialAdmin({ name, email, password }) {
  await ensureSeeded();
  const adminCount = await User.countDocuments({ role: 'admin' });
  if (adminCount > 0 || (env.adminEmail && env.adminPassword)) {
    throw new AppError('An administrator account has already been claimed.', 403);
  }
  const normalizedEmail = String(email).trim().toLowerCase();
  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    throw new AppError('An account with this email already exists.', 409);
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    passwordHash,
    role: 'admin',
    isActive: true,
    lastLoginAt: new Date().toISOString(),
  });

  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  return { user: sanitizeUser(user), accessToken, refreshToken };
}

export async function registerUser({ name, email, password }) {
  await ensureSeeded();
  const normalizedEmail = String(email).trim().toLowerCase();
  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    throw new AppError('An account with this email already exists.', 409);
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    passwordHash,
    role: 'reader',
    isActive: true,
    lastLoginAt: new Date().toISOString(),
  });

  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  return { user: sanitizeUser(user), accessToken, refreshToken };
}

export async function loginUser({ email, password }) {
  await ensureSeeded();
  const normalizedEmail = String(email).trim().toLowerCase();

  // Support env-configured ADMIN_EMAIL + ADMIN_PASSWORD override
  if (env.adminEmail && env.adminPassword && normalizedEmail === env.adminEmail && password === env.adminPassword) {
    let adminUser = await User.findOne({ email: normalizedEmail });
    if (!adminUser) {
      const passwordHash = await bcrypt.hash(password, 12);
      adminUser = await User.create({
        name: 'Editorial Admin',
        email: normalizedEmail,
        passwordHash,
        role: 'admin',
        isActive: true,
        lastLoginAt: new Date().toISOString(),
      });
    } else {
      adminUser = await User.findByIdAndUpdate(adminUser._id, {
        role: 'admin',
        lastLoginAt: new Date().toISOString(),
      }, { new: true });
    }
    const accessToken = signAccessToken(adminUser);
    const refreshToken = signRefreshToken(adminUser);
    return { user: sanitizeUser(adminUser), accessToken, refreshToken };
  }

  const user = await User.findOne({ email: normalizedEmail });
  if (!user || !user.passwordHash) {
    throw new AppError('Invalid email or password.', 401);
  }
  if (user.isActive === false) {
    throw new AppError('This account has been deactivated.', 403);
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    throw new AppError('Invalid email or password.', 401);
  }

  const updated = await User.findByIdAndUpdate(
    user._id,
    { lastLoginAt: new Date().toISOString() },
    { new: true }
  );

  const accessToken = signAccessToken(updated || user);
  const refreshToken = signRefreshToken(updated || user);
  return { user: sanitizeUser(updated || user), accessToken, refreshToken };
}

export async function refreshSession(refreshToken) {
  await ensureSeeded();
  if (!refreshToken) {
    throw new AppError('No refresh token provided.', 401);
  }
  const decoded = verifyRefreshToken(refreshToken);
  const user = await User.findById(decoded.sub);
  if (!user || user.isActive === false) {
    throw new AppError('Session is no longer valid.', 401);
  }
  const accessToken = signAccessToken(user);
  const nextRefreshToken = signRefreshToken(user);
  return { user: sanitizeUser(user), accessToken, refreshToken: nextRefreshToken };
}
