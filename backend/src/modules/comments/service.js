import { Comment } from './model.js';
import { Post } from '../posts/model.js';
import { AppError } from '../../utils/AppError.js';
import { ensureSeeded } from '../../utils/seed.js';

export async function listComments({ postId, status = 'approved', includeAll = false } = {}) {
  await ensureSeeded();
  const filter = {};
  if (postId) filter.post = postId;
  if (!includeAll) {
    filter.status = 'approved';
  } else if (status && ['approved', 'pending', 'flagged'].includes(status)) {
    filter.status = status;
  }

  return Comment.find(filter)
    .populate('post', 'title slug type')
    .sort({ createdAt: -1 })
    .limit(100);
}

export async function createComment({ postId, authorName, authorEmail, body }, user) {
  await ensureSeeded();
  const post = await Post.findById(postId);
  if (!post || post.status !== 'published') {
    throw new AppError('Post not found.', 404);
  }

  const finalName = user?.name || authorName;
  if (!finalName || finalName.trim().length < 2) {
    throw new AppError('Please provide your name to post a comment.', 400);
  }

  const comment = await Comment.create({
    post: post._id,
    author: user ? user._id : null,
    authorName: finalName.trim(),
    authorEmail: user?.email || authorEmail || '',
    body: body.trim(),
    status: 'approved',
  });

  await Post.findByIdAndUpdate(post._id, { $inc: { commentsCount: 1 } });
  return comment;
}

export async function updateCommentStatus(id, status) {
  await ensureSeeded();
  const updated = await Comment.findByIdAndUpdate(id, { $set: { status } }, { new: true }).populate('post', 'title slug');
  if (!updated) throw new AppError('Comment not found.', 404);
  return updated;
}

export async function deleteComment(id) {
  await ensureSeeded();
  const deleted = await Comment.findByIdAndDelete(id);
  if (!deleted) throw new AppError('Comment not found.', 404);
  if (deleted.post) {
    await Post.findByIdAndUpdate(deleted.post, { $inc: { commentsCount: -1 } });
  }
  return { deletedId: id };
}
