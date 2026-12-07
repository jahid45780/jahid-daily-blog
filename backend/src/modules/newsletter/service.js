import { Newsletter } from './model.js';
import { AppError } from '../../utils/AppError.js';
import { ensureSeeded } from '../../utils/seed.js';

export async function subscribe({ email, name = '' }) {
  await ensureSeeded();
  const normalized = String(email).trim().toLowerCase();
  const existing = await Newsletter.findOne({ email: normalized });
  if (existing) {
    const updated = await Newsletter.findByIdAndUpdate(
      existing._id,
      { $set: { status: 'subscribed', name: name || existing.name } },
      { new: true }
    );
    return { subscriber: updated, alreadySubscribed: existing.status === 'subscribed' };
  }
  const subscriber = await Newsletter.create({
    email: normalized,
    name: name.trim(),
    status: 'subscribed',
    subscribedAt: new Date().toISOString(),
  });
  return { subscriber, alreadySubscribed: false };
}

export async function listSubscribers() {
  await ensureSeeded();
  return Newsletter.find({}).sort({ createdAt: -1 });
}

export async function updateSubscriber(id, data) {
  await ensureSeeded();
  const updated = await Newsletter.findByIdAndUpdate(id, { $set: data }, { new: true });
  if (!updated) throw new AppError('Subscriber not found.', 404);
  return updated;
}

export async function deleteSubscriber(id) {
  await ensureSeeded();
  const deleted = await Newsletter.findByIdAndDelete(id);
  if (!deleted) throw new AppError('Subscriber not found.', 404);
  return { deletedId: id };
}
