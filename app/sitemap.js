import { listPosts } from '@/backend/src/modules/posts/service.js';

export const dynamic = 'force-dynamic';

export default async function sitemap() {
  const baseUrl =
    process.env.APP_URL && process.env.APP_URL !== 'MY_APP_URL'
      ? process.env.APP_URL.replace(/\/$/, '')
      : 'http://localhost:3000';

  const staticRoutes = ['', '/articles', '/photos', '/videos', '/search', '/about', '/contact'].map((path) => ({
    url: `${baseUrl}${path}`,
    lastModified: new Date(),
  }));

  try {
    const { items = [] } = await listPosts({ limit: 100 }, false);
    const postRoutes = items.map((post) => ({
      url: `${baseUrl}${post.type === 'video' ? `/videos/${post.slug}` : `/articles/${post.slug}`}`,
      lastModified: new Date(post.updatedAt || post.publishedAt || Date.now()),
    }));
    return [...staticRoutes, ...postRoutes];
  } catch {
    return staticRoutes;
  }
}
