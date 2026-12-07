import PublicLayoutShell from '@/frontend/src/components/layout/PublicLayoutShell.jsx';
import VideoDetailClient from '@/frontend/src/components/editorial/VideoDetailClient.jsx';
import { getPostBySlugOrId } from '@/backend/src/modules/posts/service.js';

export async function generateMetadata({ params }) {
  try {
    const resolved = await params;
    const { post } = await getPostBySlugOrId(resolved.slug, { allowDraft: false, incrementView: false });
    const title = post.seoTitleBn || post.titleBn || post.seoTitle || post.title;
    const description = post.seoDescriptionBn || post.excerptBn || post.seoDescription || post.excerpt;
    return {
      title,
      description,
      openGraph: {
        title,
        description,
        type: 'video.other',
        images: post.videoThumbnail || post.coverImage ? [{ url: post.videoThumbnail || post.coverImage }] : [],
      },
    };
  } catch {
    return { title: 'Video' };
  }
}

export default async function VideoDetailPage({ params }) {
  const resolved = await params;
  let jsonLd = null;

  try {
    const { post } = await getPostBySlugOrId(resolved.slug, { allowDraft: false, incrementView: false });
    jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'VideoObject',
      name: post.titleBn || post.title,
      description: post.excerptBn || post.excerpt || post.title,
      thumbnailUrl: post.videoThumbnail || post.coverImage || '/images/hero_3d_poster.jpg',
      uploadDate: post.publishedAt || post.createdAt,
      contentUrl: post.videoUrl || '',
    };
  } catch {
    jsonLd = null;
  }

  return (
    <PublicLayoutShell>
      {jsonLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      ) : null}
      <VideoDetailClient slug={resolved.slug} />
    </PublicLayoutShell>
  );
}
