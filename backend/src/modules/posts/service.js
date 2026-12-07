import { Post } from './model.js';
import { Category } from '../categories/model.js';
import { Tag } from '../tags/model.js';
import { Comment } from '../comments/model.js';
import { AppError } from '../../utils/AppError.js';
import { slugify } from '../../utils/slugify.js';
import { calculateReadingTime } from '../../utils/readingTime.js';
import { ensureSeeded } from '../../utils/seed.js';

export function buildPublicPostFilter(extra = {}) {
  const now = new Date();
  return {
    ...extra,
    $and: [
      ...(extra.$and || []),
      {
        $or: [
          { status: 'published' },
          { status: 'scheduled', scheduledAt: { $ne: null, $lte: now } },
        ],
      },
    ],
  };
}

function isPostPubliclyVisible(post) {
  if (!post) return false;
  if (post.status === 'published') return true;
  if (post.status === 'scheduled' && post.scheduledAt) {
    return new Date(post.scheduledAt).getTime() <= Date.now();
  }
  return false;
}

export async function listPosts(query = {}, includeDrafts = false) {
  await ensureSeeded();
  const filter = {};
  const andConditions = [];

  if (!includeDrafts) {
    const now = new Date();
    andConditions.push({
      $or: [
        { status: 'published' },
        { status: 'scheduled', scheduledAt: { $ne: null, $lte: now } },
      ],
    });
  } else if (query.status && ['draft', 'published', 'scheduled'].includes(query.status)) {
    filter.status = query.status;
  }

  if (query.type && ['article', 'photo', 'gallery', 'video'].includes(query.type)) {
    filter.type = query.type;
  }

  if (query.featured === 'true' || query.featured === true) {
    filter.featured = true;
  }
  if (query.trending === 'true' || query.trending === true) {
    filter.trending = true;
  }

  if (query.category) {
    const catParam = String(query.category).trim();
    const catBySlug = await Category.findOne({ slug: catParam });
    filter.category = catBySlug ? catBySlug._id : catParam;
  }

  if (query.tag) {
    const tagParam = String(query.tag).trim();
    const tagBySlug = await Tag.findOne({ slug: tagParam });
    filter.tags = tagBySlug ? tagBySlug._id : tagParam;
  }

  if (query.search) {
    const safeRegex = String(query.search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (safeRegex) {
      andConditions.push({
        $or: [
          { title: { $regex: safeRegex, $options: 'i' } },
          { titleBn: { $regex: safeRegex, $options: 'i' } },
          { excerpt: { $regex: safeRegex, $options: 'i' } },
          { excerptBn: { $regex: safeRegex, $options: 'i' } },
          { content: { $regex: safeRegex, $options: 'i' } },
          { contentBn: { $regex: safeRegex, $options: 'i' } },
          { authorName: { $regex: safeRegex, $options: 'i' } },
        ],
      });
    }
  }

  if (andConditions.length > 0) {
    filter.$and = andConditions;
  }

  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(query.limit) || 12));
  const skip = (page - 1) * limit;

  const sortMap = {
    newest: { publishedAt: -1, createdAt: -1 },
    popular: { views: -1, likesCount: -1 },
    oldest: { publishedAt: 1, createdAt: 1 },
  };
  const sort = sortMap[query.sort] || sortMap.newest;

  const [items, total] = await Promise.all([
    Post.find(filter)
      .populate('category', 'name nameBn slug')
      .populate('tags', 'name nameBn slug')
      .sort(sort)
      .skip(skip)
      .limit(limit),
    Post.countDocuments(filter),
  ]);

  return {
    items,
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function getPostBySlugOrId(slugOrId, { allowDraft = false, incrementView = false } = {}) {
  await ensureSeeded();
  const isHexId = /^[a-f0-9]{24}$/i.test(String(slugOrId));
  let post = await Post.findOne(isHexId ? { _id: slugOrId } : { slug: String(slugOrId).toLowerCase() })
    .populate('category', 'name nameBn slug')
    .populate('tags', 'name nameBn slug');

  if (!post && !isHexId) {
    post = await Post.findById(slugOrId).populate('category', 'name nameBn slug').populate('tags', 'name nameBn slug');
  }

  if (!post) throw new AppError('Post not found.', 404);
  if (!allowDraft && !isPostPubliclyVisible(post)) {
    throw new AppError('Post not found.', 404);
  }

  if (incrementView) {
    await Post.findByIdAndUpdate(post._id, { $inc: { views: 1 } });
    post.views = (Number(post.views) || 0) + 1;
  }

  const relatedFilter = buildPublicPostFilter({
    _id: { $ne: post._id },
  });
  if (post.category?._id || post.category) {
    relatedFilter.category = post.category?._id || post.category;
  }

  let related = await Post.find(relatedFilter)
    .populate('category', 'name nameBn slug')
    .sort({ publishedAt: -1 })
    .limit(3);

  if (related.length < 3) {
    const excludeIds = [post._id, ...related.map((r) => r._id)];
    const fallback = await Post.find(
      buildPublicPostFilter({
        _id: { $nin: excludeIds },
      })
    )
      .populate('category', 'name nameBn slug')
      .sort({ publishedAt: -1 })
      .limit(3 - related.length);
    related = [...related, ...fallback];
  }

  return { post, related };
}

function normalizeScheduleFields(status, scheduledAtInput, existingPublishedAt = null) {
  const scheduledIso = scheduledAtInput && !Number.isNaN(Date.parse(scheduledAtInput))
    ? new Date(scheduledAtInput).toISOString()
    : null;

  if (status === 'scheduled') {
    return {
      scheduledAt: scheduledIso,
      publishedAt: scheduledIso || existingPublishedAt || new Date().toISOString(),
    };
  }
  if (status === 'published') {
    return {
      scheduledAt: null,
      publishedAt: existingPublishedAt || new Date().toISOString(),
    };
  }
  return {
    scheduledAt: scheduledIso,
    publishedAt: existingPublishedAt || null,
  };
}

export async function createPost(data, user) {
  await ensureSeeded();
  let baseSlug = slugify(data.slug || data.title);
  if (!baseSlug) baseSlug = `post-${Date.now()}`;

  const existing = await Post.findOne({ slug: baseSlug });
  const slug = existing ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

  const primaryText =
    `${data.excerpt || ''} ${data.content || ''}`.trim() ||
    `${data.excerptBn || ''} ${data.contentBn || ''}`.trim();
  const readingTime = calculateReadingTime(primaryText);
  const status = data.status || 'draft';
  const scheduleMeta = normalizeScheduleFields(status, data.scheduledAt);

  const created = await Post.create({
    ...data,
    slug,
    category: data.category || null,
    tags: Array.isArray(data.tags) ? data.tags : [],
    author: user ? user._id : null,
    authorName: data.authorName || user?.name || 'Jahid Hasan',
    readingTime,
    scheduledAt: scheduleMeta.scheduledAt,
    publishedAt: scheduleMeta.publishedAt,
  });

  return Post.findById(created._id).populate('category', 'name nameBn slug').populate('tags', 'name nameBn slug');
}

export async function updatePost(id, data) {
  await ensureSeeded();
  const existing = await Post.findById(id);
  if (!existing) throw new AppError('Post not found.', 404);

  const patch = { ...data };
  if (patch.title && patch.slug === undefined && !existing.slug) {
    patch.slug = slugify(patch.title);
  } else if (patch.slug) {
    patch.slug = slugify(patch.slug);
  }

  if (
    patch.content !== undefined ||
    patch.contentBn !== undefined ||
    patch.excerpt !== undefined ||
    patch.excerptBn !== undefined
  ) {
    const enText = `${patch.excerpt ?? existing.excerpt ?? ''} ${patch.content ?? existing.content ?? ''}`.trim();
    const bnText = `${patch.excerptBn ?? existing.excerptBn ?? ''} ${patch.contentBn ?? existing.contentBn ?? ''}`.trim();
    patch.readingTime = calculateReadingTime(enText || bnText);
  }

  const nextStatus = patch.status || existing.status;
  if (patch.status !== undefined || patch.scheduledAt !== undefined) {
    const scheduleMeta = normalizeScheduleFields(
      nextStatus,
      patch.scheduledAt !== undefined ? patch.scheduledAt : existing.scheduledAt,
      existing.publishedAt
    );
    patch.scheduledAt = scheduleMeta.scheduledAt;
    patch.publishedAt = scheduleMeta.publishedAt;
  }

  await Post.findByIdAndUpdate(id, { $set: patch }, { new: true });
  return Post.findById(id).populate('category', 'name nameBn slug').populate('tags', 'name nameBn slug');
}

export async function deletePost(id) {
  await ensureSeeded();
  const deleted = await Post.findByIdAndDelete(id);
  if (!deleted) throw new AppError('Post not found.', 404);
  await Comment.deleteMany({ post: id });
  return { deletedId: id };
}
