'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Play } from 'lucide-react';
import { useGetPostsQuery, useGetCategoriesQuery } from '../../services/apiSlice.js';
import { useLanguage } from '../../i18n/translations.js';
import MediaFallback from './MediaFallback.jsx';
import { CardGridSkeleton } from './LoadingSkeletons.jsx';
import EmptyState from './EmptyState.jsx';
import { formatDate, formatNumber } from '../../utils/formatters.js';

export default function VideosGalleryClient() {
  const { lang, t, l } = useLanguage();
  const [category, setCategory] = useState('');
  const { data: categories = [] } = useGetCategoriesQuery();
  const { data, isLoading } = useGetPostsQuery({
    type: 'video',
    limit: 24,
    ...(category ? { category } : {}),
  });

  const videos = data?.items || [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <div className="border-b border-border pb-8 space-y-3">
        <p className="text-xs font-medium uppercase tracking-wider text-primary">{t('videosEyebrow')}</p>
        <h1 className="font-editorial text-4xl font-semibold tracking-tight text-foreground">
          {t('videosTitle')}
        </h1>
        <p className="max-w-2xl text-base text-muted-foreground">
          {t('videosSubtitle')}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setCategory('')}
          className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
            category === ''
              ? 'bg-foreground text-background'
              : 'bg-secondary text-muted-foreground hover:text-foreground'
          }`}
        >
          {t('allCategories')}
        </button>
        {categories.map((cat) => (
          <button
            key={cat._id}
            type="button"
            onClick={() => setCategory(cat.slug)}
            className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              category === cat.slug
                ? 'bg-foreground text-background'
                : 'bg-secondary text-muted-foreground hover:text-foreground'
            }`}
          >
            {l(cat, 'name')}
          </button>
        ))}
      </div>

      {isLoading ? (
        <CardGridSkeleton count={3} />
      ) : videos.length === 0 ? (
        <EmptyState
          title={t('emptyTitleDefault')}
          description={t('emptyDescDefault')}
          actionHref="/admin"
          actionLabel={t('navOpenStudio')}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {videos.map((vid) => (
            <Link
              key={vid._id}
              href={`/videos/${vid.slug}`}
              className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-colors hover:border-foreground/25"
            >
              <div className="relative aspect-video overflow-hidden bg-black">
                <MediaFallback
                  src={vid.videoThumbnail || vid.coverImage}
                  alt={l(vid, 'title')}
                  fallbackTitle={l(vid, 'title')}
                  className="h-full w-full object-cover opacity-90 transition-transform duration-300 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 flex items-center justify-center bg-black/25 group-hover:bg-black/35 transition-colors">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-black shadow">
                    <Play className="h-5 w-5 fill-current ml-0.5" />
                  </span>
                </div>
                {vid.videoDuration ? (
                  <span className="absolute bottom-3 right-3 rounded bg-black/80 px-2 py-0.5 font-mono text-xs tabular-nums text-white">
                    {vid.videoDuration}
                  </span>
                ) : null}
              </div>

              <div className="flex flex-1 flex-col p-5 space-y-2">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span className="font-medium text-primary">{l(vid.category, 'name') || t('navVideos')}</span>
                  <span aria-hidden="true">·</span>
                  <span>{formatDate(vid.publishedAt || vid.createdAt, lang)}</span>
                </div>
                <h2 className="font-editorial text-xl font-semibold text-foreground group-hover:text-primary transition-colors">
                  {l(vid, 'title')}
                </h2>
                {l(vid, 'excerpt') ? (
                  <p className="line-clamp-2 text-sm text-muted-foreground">{l(vid, 'excerpt')}</p>
                ) : null}
                <div className="mt-auto pt-3 flex items-center justify-between border-t border-border/60 text-xs text-muted-foreground">
                  <span>{vid.authorName || t('brandName')}</span>
                  <span className="font-mono tabular-nums">
                    {formatNumber(vid.views || 0, lang)} {t('viewsLabel')}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
