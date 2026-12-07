import { Bookmark } from './model.js';
import { Post } from '../posts/model.js';
import { AppError } from '../../utils/AppError.js';
import { ensureSeeded } from '../../utils/seed.js';

export async function listBookmarks({ user, visitorKey }) {
  await ensureSeeded();
  if (!user && !visitorKey) return [];
  const filter = user ? { user: user._id } : { visitorKey };
  const items = await Bookmark.find(filter)
    .populate('post')
    .sort({ createdAt: -1 });
  return items.filter(
    (b) =>
      b.post &&
      (b.post.status === 'published' ||
        (b.post.status === 'scheduled' && b.post.scheduledAt && new Date(b.post.scheduledAt) <= new Date()))
  );
}

export async function toggleBookmark({ postId, visitorKey }, user) {
  await ensureSeeded();
  const post = await Post.findById(postId);
  if (!post) throw new AppError('Post not found.', 404);

  const key = user ? { post: postId, user: user._id } : { post: postId, visitorKey: visitorKey || 'anon' };
  const existing = await Bookmark.findOne(key);

  if (existing) {
    await Bookmark.findByIdAndDelete(existing._id);
    const updated = await Post.findByIdAndUpdate(postId, { $inc: { bookmarksCount: -1 } }, { new: true });
    return { bookmarked: false, bookmarksCount: Math.max(0, Number(updated?.bookmarksCount || 0)) };
  }

  await Bookmark.create({
    post: postId,
    user: user ? user._id : null,
    visitorKey: user ? '' : visitorKey || 'anon',
  });
  const updated = await Post.findByIdAndUpdate(postId, { $inc: { bookmarksCount: 1 } }, { new: true });
  return { bookmarked: true, bookmarksCount: Number(updated?.bookmarksCount || 0) };
}
