import { Like } from './model.js';
import { Post } from '../posts/model.js';
import { AppError } from '../../utils/AppError.js';
import { ensureSeeded } from '../../utils/seed.js';

export async function getLikeStatus({ postId, user, visitorKey }) {
  await ensureSeeded();
  const filter = user ? { post: postId, user: user._id } : { post: postId, visitorKey };
  const existing = visitorKey || user ? await Like.findOne(filter) : null;
  const post = await Post.findById(postId).select('likesCount');
  return {
    liked: Boolean(existing),
    likesCount: Number(post?.likesCount || 0),
  };
}

export async function toggleLike({ postId, visitorKey }, user) {
  await ensureSeeded();
  const post = await Post.findById(postId);
  if (!post) throw new AppError('Post not found.', 404);

  const key = user ? { post: postId, user: user._id } : { post: postId, visitorKey: visitorKey || 'anon' };
  const existing = await Like.findOne(key);

  if (existing) {
    await Like.findByIdAndDelete(existing._id);
    const updated = await Post.findByIdAndUpdate(postId, { $inc: { likesCount: -1 } }, { new: true });
    return { liked: false, likesCount: Math.max(0, Number(updated?.likesCount || 0)) };
  }

  await Like.create({
    post: postId,
    user: user ? user._id : null,
    visitorKey: user ? '' : visitorKey || 'anon',
  });
  const updated = await Post.findByIdAndUpdate(postId, { $inc: { likesCount: 1 } }, { new: true });
  return { liked: true, likesCount: Number(updated?.likesCount || 0) };
}
