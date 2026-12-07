import { Tag } from './model.js';
import { AppError } from '../../utils/AppError.js';
import { slugify } from '../../utils/slugify.js';
import { ensureSeeded } from '../../utils/seed.js';

export async function listTags() {
  await ensureSeeded();
  return Tag.find({}).sort({ name: 1 });
}

export async function createTag(data) {
  await ensureSeeded();
  const slug = slugify(data.slug || data.name);
  const existing = await Tag.findOne({ slug });
  if (existing) throw new AppError('A tag with this slug already exists.', 409);
  return Tag.create({ name: data.name.trim(), slug });
}

export async function updateTag(id, data) {
  await ensureSeeded();
  const patch = { ...data };
  if (patch.name && !patch.slug) patch.slug = slugify(patch.name);
  const updated = await Tag.findByIdAndUpdate(id, { $set: patch }, { new: true });
  if (!updated) throw new AppError('Tag not found.', 404);
  return updated;
}

export async function deleteTag(id) {
  await ensureSeeded();
  const deleted = await Tag.findByIdAndDelete(id);
  if (!deleted) throw new AppError('Tag not found.', 404);
  return { deletedId: id };
}
