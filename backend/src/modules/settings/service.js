import { WebsiteSettings, ContactInquiry } from './model.js';
import { ensureSeeded } from '../../utils/seed.js';

export async function getPublicSettings() {
  await ensureSeeded();
  let settings = await WebsiteSettings.findOne({ key: 'default' });
  if (!settings) {
    settings = await WebsiteSettings.create({ key: 'default' });
  }
  return settings;
}

export async function updateSettings(data) {
  await ensureSeeded();
  const current = await getPublicSettings();
  const patch = { ...data };
  if (data.socialLinks) {
    patch.socialLinks = { ...(current.socialLinks || {}), ...data.socialLinks };
  }
  return WebsiteSettings.findByIdAndUpdate(current._id, { $set: patch }, { new: true });
}

export async function submitContactInquiry(data) {
  await ensureSeeded();
  return ContactInquiry.create({
    name: data.name.trim(),
    email: data.email.trim().toLowerCase(),
    subject: data.subject.trim(),
    message: data.message.trim(),
    status: 'unread',
  });
}

export async function listContactInquiries() {
  await ensureSeeded();
  return ContactInquiry.find({}).sort({ createdAt: -1 }).limit(100);
}
