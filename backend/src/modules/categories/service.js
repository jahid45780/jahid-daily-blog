import { Category } from './model.js';
import { Post } from '../posts/model.js';
import { AppError } from '../../utils/AppError.js';
import { slugify } from '../../utils/slugify.js';
import { ensureSeeded } from '../../utils/seed.js';

export async function listCategories() {
  await ensureSeeded();
  const now = new Date();
  const [categories, posts] = await Promise.all([
    Category.find({}).sort({ order: 1, name: 1 }),
    Post.find({
      $or: [
        { status: 'published' },
        { status: 'scheduled', scheduledAt: { $ne: null, $lte: now } },
      ],
    }).select('category'),
  ]);
  const counts = new Map();
  for (const p of posts) {
    const cid = String(p.category?._id || p.category || '');
    if (cid) counts.set(cid, (counts.get(cid) || 0) + 1);
  }
  return categories.map((cat) => ({
    ...cat,
    postCount: counts.get(String(cat._id)) || 0,
  }));
}

export async function createCategory(data) {
  await ensureSeeded();
  const slug = slugify(data.slug || data.name);
  const existing = await Category.findOne({ slug });
  if (existing) throw new AppError('A category with this slug already exists.', 409);
  return Category.create({ ...data, slug });
}

export async function updateCategory(id, data) {
  await ensureSeeded();
  const patch = { ...data };
  if (patch.name && !patch.slug) patch.slug = slugify(patch.name);
  const updated = await Category.findByIdAndUpdate(id, { $set: patch }, { new: true });
  if (!updated) throw new AppError('Category not found.', 404);
  return updated;
}

export async function deleteCategory(id) {
  await ensureSeeded();
  const deleted = await Category.findByIdAndDelete(id);
  if (!deleted) throw new AppError('Category not found.', 404);
  await Post.updateMany({ category: id }, { $set: { category: null } });
  return { deletedId: id };
}
