import { v2 as cloudinary } from 'cloudinary';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { env, isCloudinaryConfigured } from './env.js';
import { AppError } from '../utils/AppError.js';

const UPLOAD_DIR = path.resolve(process.cwd(), 'public', 'uploads');

const ALLOWED_IMAGE_MIME = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
]);

const ALLOWED_VIDEO_MIME = new Set([
  'video/mp4',
  'video/webm',
  'video/quicktime',
  'video/ogg',
]);

const EXT_MAP = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'image/avif': '.avif',
  'video/mp4': '.mp4',
  'video/webm': '.webm',
  'video/quicktime': '.mov',
  'video/ogg': '.ogv',
};

if (isCloudinaryConfigured()) {
  cloudinary.config({
    cloud_name: env.cloudinaryCloudName,
    api_key: env.cloudinaryApiKey,
    api_secret: env.cloudinaryApiSecret,
    secure: true,
  });
}

export function validateUploadFile({ mimeType, sizeBytes }) {
  const isImage = ALLOWED_IMAGE_MIME.has(mimeType);
  const isVideo = ALLOWED_VIDEO_MIME.has(mimeType);

  if (!isImage && !isVideo) {
    throw new AppError(
      'Unsupported file format. Upload JPEG, PNG, WebP, AVIF, GIF, MP4, WebM, or MOV files.',
      400
    );
  }

  const maxBytes = isVideo ? 100 * 1024 * 1024 : 15 * 1024 * 1024;
  if (sizeBytes > maxBytes) {
    throw new AppError(
      isVideo ? 'Video files must be 100MB or smaller.' : 'Image files must be 15MB or smaller.',
      400
    );
  }

  return isVideo ? 'video' : 'image';
}

export async function uploadMediaBuffer(buffer, { mimeType, originalName }) {
  const mediaType = validateUploadFile({ mimeType, sizeBytes: buffer.length });

  if (isCloudinaryConfigured()) {
    const base64 = buffer.toString('base64');
    const dataUri = `data:${mimeType};base64,${base64}`;
    const result = await cloudinary.uploader.upload(dataUri, {
      folder: 'meridian-media',
      resource_type: mediaType === 'video' ? 'video' : 'image',
    });

    const thumbnailUrl =
      mediaType === 'video'
        ? cloudinary.url(result.public_id, {
            resource_type: 'video',
            format: 'jpg',
            transformation: [{ width: 1280, height: 720, crop: 'fill' }],
          })
        : result.secure_url;

    return {
      type: mediaType,
      url: result.secure_url,
      thumbnailUrl,
      publicId: result.public_id,
      provider: 'cloudinary',
      mimeType,
      sizeBytes: buffer.length,
      width: result.width || null,
      height: result.height || null,
      duration: result.duration || null,
    };
  }

  if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  }

  const safeExt = EXT_MAP[mimeType] || '.bin';
  const baseSlug = path
    .basename(originalName || 'upload', path.extname(originalName || ''))
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40) || 'media';
  const fileName = `${baseSlug}-${crypto.randomBytes(6).toString('hex')}${safeExt}`;
  const resolvedPath = path.resolve(UPLOAD_DIR, fileName);

  if (!resolvedPath.startsWith(UPLOAD_DIR + path.sep)) {
    throw new AppError('Invalid upload path.', 400);
  }

  fs.writeFileSync(resolvedPath, buffer);

  return {
    type: mediaType,
    url: `/uploads/${fileName}`,
    thumbnailUrl: mediaType === 'image' ? `/uploads/${fileName}` : '/images/video_studio_documentary.jpg',
    publicId: fileName,
    provider: 'local',
    mimeType,
    sizeBytes: buffer.length,
    width: null,
    height: null,
    duration: null,
  };
}

export async function deleteRemoteMedia(publicId, type = 'image', provider = 'local') {
  if (!publicId) return;
  if (provider === 'cloudinary' && isCloudinaryConfigured()) {
    try {
      await cloudinary.uploader.destroy(publicId, {
        resource_type: type === 'video' ? 'video' : 'image',
      });
    } catch (err) {
      console.error('Cloudinary deletion warning:', err?.message);
    }
    return;
  }

  if (provider === 'local') {
    const resolvedPath = path.resolve(UPLOAD_DIR, path.basename(publicId));
    if (resolvedPath.startsWith(UPLOAD_DIR + path.sep) && fs.existsSync(resolvedPath)) {
      fs.unlinkSync(resolvedPath);
    }
  }
}
