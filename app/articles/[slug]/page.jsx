import PublicLayoutShell from '@/frontend/src/components/layout/PublicLayoutShell.jsx';
import ArticleDetailClient from '@/frontend/src/components/editorial/ArticleDetailClient.jsx';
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
        type: 'article',
        images: post.coverImage ? [{ url: post.coverImage }] : [],
      },
    };
  } catch {
    return { title: 'Article' };
  }
}

export default async function ArticleDetailPage({ params }) {
  const resolved = await params;
  let jsonLd = null;

  try {
    const { post } = await getPostBySlugOrId(resolved.slug, { allowDraft: false, incrementView: false });
    jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: post.titleBn || post.title,
      alternativeHeadline: post.title,
      description: post.excerptBn || post.excerpt,
      image: post.coverImage ? [post.coverImage] : [],
      datePublished: post.publishedAt || post.createdAt,
      dateModified: post.updatedAt || post.publishedAt,
      author: {
        '@type': 'Person',
        name: post.authorName || 'Jahid Hasan',
      },
      publisher: {
        '@type': 'Organization',
        name: 'Jahid Daily Blog',
      },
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
      <ArticleDetailClient slug={resolved.slug} />
    </PublicLayoutShell>
  );
}
