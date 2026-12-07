import { Media } from './model.js';
import { Category } from '../categories/model.js';
import { uploadMediaBuffer, deleteRemoteMedia } from '../../config/cloudinary.js';
import { AppError } from '../../utils/AppError.js';
import { ensureSeeded } from '../../utils/seed.js';

export async function listMedia(query = {}) {
  await ensureSeeded();
  const filter = {};

  if (query.type && ['image', 'video'].includes(query.type)) {
    filter.type = query.type;
  }
  if (query.featured === 'true') {
    filter.featured = true;
  }
  if (query.category) {
    const catParam = String(query.category).trim();
    const cat = await Category.findOne({ slug: catParam });
    filter.category = cat ? cat._id : catParam;
  }
  if (query.search) {
    const safeRegex = String(query.search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (safeRegex) {
      filter.$or = [
        { title: { $regex: safeRegex, $options: 'i' } },
        { titleBn: { $regex: safeRegex, $options: 'i' } },
        { caption: { $regex: safeRegex, $options: 'i' } },
        { captionBn: { $regex: safeRegex, $options: 'i' } },
      ];
    }
  }

  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(60, Math.max(1, Number(query.limit) || 24));
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    Media.find(filter)
      .populate('category', 'name nameBn slug')
      .populate('tags', 'name nameBn slug')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Media.countDocuments(filter),
  ]);

  return { items, total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) };
}

export async function uploadAndSaveMedia({ buffer, mimeType, originalName, meta }, user) {
  await ensureSeeded();
  if (!buffer || buffer.length === 0) {
    throw new AppError('No media file provided.', 400);
  }

  const uploaded = await uploadMediaBuffer(buffer, { mimeType, originalName });

  const media = await Media.create({
    title: (meta?.title || originalName || 'Untitled Media').trim(),
    titleBn: (meta?.titleBn || '').trim(),
    caption: (meta?.caption || '').trim(),
    captionBn: (meta?.captionBn || '').trim(),
    altText: (meta?.altText || meta?.title || originalName || 'Media asset').trim(),
    altTextBn: (meta?.altTextBn || '').trim(),
    type: uploaded.type,
    url: uploaded.url,
    thumbnailUrl: uploaded.thumbnailUrl,
    publicId: uploaded.publicId,
    provider: uploaded.provider,
    mimeType: uploaded.mimeType,
    sizeBytes: uploaded.sizeBytes,
    width: uploaded.width,
    height: uploaded.height,
    duration: uploaded.duration,
    category: meta?.category || null,
    tags: Array.isArray(meta?.tags) ? meta.tags : [],
    featured: Boolean(meta?.featured),
    uploadedBy: user ? user._id : null,
  });

  return Media.findById(media._id).populate('category', 'name nameBn slug').populate('tags', 'name nameBn slug');
}

export async function updateMedia(id, data) {
  await ensureSeeded();
  const updated = await Media.findByIdAndUpdate(id, { $set: data }, { new: true })
    .populate('category', 'name nameBn slug')
    .populate('tags', 'name nameBn slug');
  if (!updated) throw new AppError('Media item not found.', 404);
  return updated;
}

export async function deleteMedia(id) {
  await ensureSeeded();
  const item = await Media.findById(id);
  if (!item) throw new AppError('Media item not found.', 404);
  await deleteRemoteMedia(item.publicId, item.type, item.provider);
  await Media.findByIdAndDelete(id);
  return { deletedId: id };
}
