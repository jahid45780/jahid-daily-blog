'use client';

import { useRef } from 'react';
import Link from 'next/link';
import Markdown from 'react-markdown';
import { ArrowLeft } from 'lucide-react';
import { useGetPostDetailQuery } from '../../services/apiSlice.js';
import { useLanguage } from '../../i18n/translations.js';
import VideoPlayer from './VideoPlayer.jsx';
import InteractionBar from './InteractionBar.jsx';
import CommentSection from './CommentSection.jsx';
import ArticleCard from './ArticleCard.jsx';
import EmptyState from './EmptyState.jsx';
import ReadingProgressBar from './ReadingProgressBar.jsx';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDate, formatNumber, getPostReadingTime } from '../../utils/formatters.js';

export default function VideoDetailClient({ slug }) {
  const { lang, t, l } = useLanguage();
  const { data, isLoading, isError } = useGetPostDetailQuery({ slug, trackView: true });
  const readingRef = useRef(null);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 space-y-6">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="aspect-video w-full rounded-xl" />
        <Skeleton className="h-10 w-2/3" />
      </div>
    );
  }

  if (isError || !data?.post) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState
          title={t('noResultsTitle')}
          description={t('noResultsDesc')}
          actionHref="/videos"
          actionLabel={t('backToVideos')}
        />
      </div>
    );
  }

  const { post, related = [] } = data;
  const title = l(post, 'title');
  const excerpt = l(post, 'excerpt');
  const content = l(post, 'content');

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      {content ? <ReadingProgressBar targetRef={readingRef} /> : null}

      <div ref={readingRef} className="space-y-8">
        <Link
          href="/videos"
          className="inline-flex items-center gap-2 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{t('backToVideos')}</span>
        </Link>

        <VideoPlayer
          src={post.videoUrl}
          poster={post.videoThumbnail || post.coverImage}
          title={title}
        />

        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <span className="font-medium text-primary">{l(post.category, 'name') || t('navVideos')}</span>
            <span aria-hidden="true">·</span>
            <span>{formatDate(post.publishedAt || post.createdAt, lang)}</span>
            {post.videoDuration ? (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{post.videoDuration}</span>
              </>
            ) : null}
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {formatNumber(getPostReadingTime(post, lang), lang)} {t('minRead')}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {formatNumber(post.views || 0, lang)} {t('viewsLabel')}
            </span>
          </div>

          <h1 className="font-editorial text-3xl sm:text-4xl font-semibold tracking-tight text-foreground text-balance">
            {title}
          </h1>

          {excerpt ? (
            <p className="text-base leading-relaxed text-muted-foreground max-w-3xl">{excerpt}</p>
          ) : null}

          <p className="text-sm text-muted-foreground">
            {lang === 'bn' ? 'নির্মাতা: ' : 'Directed by '}
            <strong className="font-medium text-foreground">{post.authorName || t('brandName')}</strong>
          </p>
        </div>

        <InteractionBar post={post} />

        {content ? (
          <div className="editorial-prose max-w-prose">
            <Markdown>{content}</Markdown>
          </div>
        ) : null}
      </div>

      <CommentSection postId={post._id} />

      {related.length > 0 ? (
        <section className="mt-12 border-t border-border pt-10 space-y-6">
          <h2 className="font-editorial text-2xl font-semibold text-foreground">{t('relatedVideos')}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {related.map((item) => (
              <ArticleCard key={item._id} post={item} variant="compact" />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
