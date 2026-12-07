import crypto from 'node:crypto';

const globalForSecrets = globalThis;

if (!globalForSecrets.__meridianSecrets) {
  globalForSecrets.__meridianSecrets = {
    accessSecret: process.env.JWT_ACCESS_SECRET || crypto.randomBytes(32).toString('hex'),
    refreshSecret: process.env.JWT_REFRESH_SECRET || crypto.randomBytes(32).toString('hex'),
  };
}

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  appUrl: process.env.APP_URL || 'http://localhost:3000',
  mongodbUri: (process.env.MONGODB_URI || '').trim(),
  jwtAccessSecret: process.env.JWT_ACCESS_SECRET || globalForSecrets.__meridianSecrets.accessSecret,
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || globalForSecrets.__meridianSecrets.refreshSecret,
  cloudinaryCloudName: (process.env.CLOUDINARY_CLOUD_NAME || '').trim(),
  cloudinaryApiKey: (process.env.CLOUDINARY_API_KEY || '').trim(),
  cloudinaryApiSecret: (process.env.CLOUDINARY_API_SECRET || '').trim(),
  adminEmail: (process.env.ADMIN_EMAIL || '').trim().toLowerCase(),
  adminPassword: process.env.ADMIN_PASSWORD || '',
};

export function isMongoConfigured() {
  return Boolean(env.mongodbUri);
}

export function isCloudinaryConfigured() {
  return Boolean(env.cloudinaryCloudName && env.cloudinaryApiKey && env.cloudinaryApiSecret);
}
