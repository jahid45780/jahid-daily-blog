import { Post } from '../posts/model.js';
import { User } from '../users/model.js';
import { Comment } from '../comments/model.js';
import { Media } from '../media/model.js';
import { Newsletter } from '../newsletter/model.js';
import { ContactInquiry } from '../settings/model.js';
import { isMongoConfigured, isCloudinaryConfigured } from '../../config/env.js';
import { ensureSeeded } from '../../utils/seed.js';

export async function getDashboardAnalytics() {
  await ensureSeeded();
  const [posts, totalUsers, totalComments, pendingComments, totalMedia, activeSubscribers, unreadInquiries] =
    await Promise.all([
      Post.find({}).populate('category', 'name nameBn slug').sort({ views: -1 }),
      User.countDocuments({}),
      Comment.countDocuments({}),
      Comment.countDocuments({ status: 'pending' }),
      Media.countDocuments({}),
      Newsletter.countDocuments({ status: 'subscribed' }),
      ContactInquiry.countDocuments({ status: 'unread' }),
    ]);

  let totalViews = 0;
  let totalLikes = 0;
  let publishedPosts = 0;
  let draftPosts = 0;
  const byType = { article: 0, photo: 0, gallery: 0, video: 0 };

  for (const p of posts) {
    totalViews += Number(p.views) || 0;
    totalLikes += Number(p.likesCount) || 0;
    if (p.status === 'published' || (p.status === 'scheduled' && p.scheduledAt && new Date(p.scheduledAt) <= new Date())) {
      publishedPosts++;
    } else {
      draftPosts++;
    }
    if (p.type in byType) byType[p.type]++;
  }

  const topPosts = posts.slice(0, 6).map((p) => ({
    _id: String(p._id),
    title: p.title,
    titleBn: p.titleBn || '',
    slug: p.slug,
    type: p.type,
    status: p.status,
    views: Number(p.views) || 0,
    likesCount: Number(p.likesCount) || 0,
    commentsCount: Number(p.commentsCount) || 0,
    category: p.category?.name || 'Uncategorized',
    categoryBn: p.category?.nameBn || '',
  }));

  return {
    summary: {
      totalPosts: posts.length,
      publishedPosts,
      draftPosts,
      totalViews,
      totalLikes,
      totalUsers,
      totalComments,
      pendingComments,
      totalMedia,
      activeSubscribers,
      unreadInquiries,
    },
    postsByType: byType,
    topPosts,
    integrations: {
      databaseMode: isMongoConfigured() ? 'mongodb' : 'local-store',
      mediaProvider: isCloudinaryConfigured() ? 'cloudinary' : 'local',
    },
  };
}
