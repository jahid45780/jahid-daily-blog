'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import Markdown from 'react-markdown';
import { ArrowLeft } from 'lucide-react';
import { useGetPostDetailQuery } from '../../services/apiSlice.js';
import { useLanguage } from '../../i18n/translations.js';
import MediaFallback from './MediaFallback.jsx';
import InteractionBar from './InteractionBar.jsx';
import CommentSection from './CommentSection.jsx';
import ArticleCard from './ArticleCard.jsx';
import LightboxModal from './LightboxModal.jsx';
import VideoPlayer from './VideoPlayer.jsx';
import ReadingProgressBar from './ReadingProgressBar.jsx';
import { Skeleton } from '@/components/ui/skeleton';
import EmptyState from './EmptyState.jsx';
import { formatDate, formatNumber, getPostReadingTime } from '../../utils/formatters.js';

export default function ArticleDetailClient({ slug }) {
  const { lang, t, l } = useLanguage();
  const { data, isLoading, isError } = useGetPostDetailQuery({ slug, trackView: true });
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const readingRef = useRef(null);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 space-y-6">
        <Skeleton className="h-5 w-36" />
        <Skeleton className="h-14 w-full" />
        <Skeleton className="h-6 w-2/3" />
        <Skeleton className="aspect-[16/9] w-full rounded-xl" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (isError || !data?.post) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState
          title={t('noResultsTitle')}
          description={t('noResultsDesc')}
          actionHref="/articles"
          actionLabel={t('backToArticles')}
        />
      </div>
    );
  }

  const { post, related = [] } = data;
  const gallery = Array.isArray(post.galleryImages) ? post.galleryImages : [];
  const title = l(post, 'title');
  const excerpt = l(post, 'excerpt');
  const content = l(post, 'content');

  return (
    <article className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <ReadingProgressBar targetRef={readingRef} />

      <div ref={readingRef}>
        <Link
          href="/articles"
          className="inline-flex items-center gap-2 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{t('backToArticles')}</span>
        </Link>

        <header className="mt-6 space-y-5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <span className="font-medium text-primary">{l(post.category, 'name') || t('brandName')}</span>
            <span aria-hidden="true">·</span>
            <span>{formatDate(post.publishedAt || post.createdAt, lang)}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {formatNumber(getPostReadingTime(post, lang), lang)} {t('minRead')}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {formatNumber(post.views || 0, lang)} {t('viewsLabel')}
            </span>
          </div>

          <h1 className="font-editorial text-3xl sm:text-5xl font-semibold tracking-tight leading-[1.15] text-foreground text-balance">
            {title}
          </h1>

          {excerpt ? (
            <p className="text-lg leading-relaxed text-muted-foreground">{excerpt}</p>
          ) : null}

          <div className="flex items-center justify-between pt-2 text-sm text-muted-foreground">
            <span>
              {lang === 'bn' ? 'লিখেছেন: ' : 'By '}
              <strong className="font-medium text-foreground">{post.authorName || 'Jahid Hasan'}</strong>
            </span>
            {post.tags?.length > 0 ? (
              <div className="flex flex-wrap items-center gap-2 text-xs">
                {post.tags.map((tag, idx) => (
                  <span key={tag._id || idx}>#{l(tag, 'name')}</span>
                ))}
              </div>
            ) : null}
          </div>
        </header>

        {post.type === 'video' && post.videoUrl ? (
          <div className="mt-8">
            <VideoPlayer src={post.videoUrl} poster={post.videoThumbnail || post.coverImage} title={title} />
          </div>
        ) : post.coverImage ? (
          <figure className="mt-8">
            <div className="overflow-hidden rounded-xl border border-border bg-secondary">
              <MediaFallback
                src={post.coverImage}
                alt={title}
                fallbackTitle={title}
                className="max-h-[560px] w-full object-cover"
              />
            </div>
          </figure>
        ) : null}

        <div className="mt-8">
          <InteractionBar post={post} />
        </div>

        <div className="editorial-prose mx-auto mt-10 max-w-prose">
          <Markdown>{content || ''}</Markdown>
        </div>

        {gallery.length > 0 ? (
          <section className="mt-12 space-y-4 border-t border-border pt-10">
            <h2 className="font-editorial text-2xl font-semibold text-foreground">
              {t('photoGalleryTitle')} ({formatNumber(gallery.length, lang)})
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {gallery.map((img, idx) => (
                <button
                  key={`${img.url}-${idx}`}
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  className="group text-left overflow-hidden rounded-xl border border-border bg-card cursor-pointer"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-secondary">
                    <MediaFallback
                      src={img.url}
                      alt={l(img, 'alt') || l(img, 'caption') || title}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                  {l(img, 'caption') ? (
                    <p className="p-3 text-xs font-serif italic text-muted-foreground">{l(img, 'caption')}</p>
                  ) : null}
                </button>
              ))}
            </div>
            <LightboxModal
              items={gallery.map((g) => ({ ...g, title }))}
              activeIndex={lightboxIndex}
              onClose={() => setLightboxIndex(null)}
              onNavigate={setLightboxIndex}
            />
          </section>
        ) : null}
      </div>

      <CommentSection postId={post._id} />

      {related.length > 0 ? (
        <section className="mt-16 border-t border-border pt-12 space-y-6">
          <h2 className="font-editorial text-2xl font-semibold text-foreground">{t('relatedStories')}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {related.map((item) => (
              <ArticleCard key={item._id} post={item} variant="compact" />
            ))}
          </div>
        </section>
      ) : null}
    </article>
  );
}
