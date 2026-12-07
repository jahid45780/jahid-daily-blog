import { User } from './model.js';
import { AppError } from '../../utils/AppError.js';
import { ensureSeeded } from '../../utils/seed.js';

export async function listUsers({ page = 1, limit = 20, search = '' } = {}) {
  await ensureSeeded();
  const filter = {};
  if (search) {
    const safeRegex = String(search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { name: { $regex: safeRegex, $options: 'i' } },
      { email: { $regex: safeRegex, $options: 'i' } },
    ];
  }
  const skip = (Math.max(1, Number(page)) - 1) * Number(limit);
  const [users, total] = await Promise.all([
    User.find(filter).select('-passwordHash').sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
    User.countDocuments(filter),
  ]);
  return { items: users, total, page: Number(page), limit: Number(limit) };
}

export async function updateUser(id, data, currentUser) {
  await ensureSeeded();
  const target = await User.findById(id);
  if (!target) throw new AppError('User not found.', 404);

  if (String(target._id) === String(currentUser._id) && data.role && data.role !== 'admin') {
    throw new AppError('Administrators cannot demote their own account.', 400);
  }
  if (String(target._id) === String(currentUser._id) && data.isActive === false) {
    throw new AppError('Administrators cannot deactivate their own account.', 400);
  }

  const updated = await User.findByIdAndUpdate(id, { $set: data }, { new: true }).select('-passwordHash');
  return updated;
}

export async function deleteUser(id, currentUser) {
  await ensureSeeded();
  if (String(id) === String(currentUser._id)) {
    throw new AppError('You cannot delete your own account.', 400);
  }
  const deleted = await User.findByIdAndDelete(id);
  if (!deleted) throw new AppError('User not found.', 404);
  return { deletedId: id };
}
