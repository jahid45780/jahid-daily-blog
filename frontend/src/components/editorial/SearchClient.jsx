'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { useGetPostsQuery, useGetMediaQuery, useGetCategoriesQuery } from '../../services/apiSlice.js';
import { useLanguage } from '../../i18n/translations.js';
import { formatNumber } from '../../utils/formatters.js';
import ArticleCard from './ArticleCard.jsx';
import MediaFallback from './MediaFallback.jsx';
import LightboxModal from './LightboxModal.jsx';
import { CardGridSkeleton } from './LoadingSkeletons.jsx';
import EmptyState from './EmptyState.jsx';

export default function SearchClient() {
  const { lang, t, l } = useLanguage();
  const searchParams = useSearchParams();
  const initialQ = searchParams.get('q') || '';
  const [queryText, setQueryText] = useState(initialQ);
  const [debouncedQ, setDebouncedQ] = useState(initialQ);
  const [typeFilter, setTypeFilter] = useState('');
  const [category, setCategory] = useState('');
  const [lightboxIndex, setLightboxIndex] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQ(queryText.trim()), 250);
    return () => clearTimeout(timer);
  }, [queryText]);

  const { data: categories = [] } = useGetCategoriesQuery();
  const { data: postsData, isLoading: loadingPosts } = useGetPostsQuery({
    search: debouncedQ,
    type: typeFilter,
    category,
    limit: 24,
  });
  const { data: mediaData, isLoading: loadingMedia } = useGetMediaQuery({
    search: debouncedQ,
    category,
    type: 'image',
    limit: 12,
  });

  const posts = postsData?.items || [];
  const photos = typeFilter && typeFilter !== 'photo' ? [] : mediaData?.items || [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <div className="border-b border-border pb-8 space-y-4">
        <p className="text-xs font-medium uppercase tracking-wider text-primary">{t('searchEyebrow')}</p>
        <h1 className="font-editorial text-4xl font-semibold tracking-tight text-foreground">
          {t('searchTitle')}
        </h1>

        <div className="relative max-w-2xl pt-2">
          <Search className="pointer-events-none absolute left-4 top-[56%] -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input
            type="search"
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder={t('searchInputPlaceholder')}
            className="h-12 pl-12 text-base"
          />
        </div>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCategory('')}
            className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              category === '' ? 'bg-foreground text-background' : 'bg-secondary text-muted-foreground hover:text-foreground'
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

        <div className="flex items-center gap-1 rounded-lg bg-secondary p-1 self-start">
          {[
            { value: '', label: t('searchAllTypes') },
            { value: 'article', label: t('typeArticle') },
            { value: 'photo', label: t('typePhoto') },
            { value: 'gallery', label: t('typeGallery') },
            { value: 'video', label: t('navVideos') },
          ].map((tab) => (
            <button
              key={tab.value || 'all'}
              type="button"
              onClick={() => setTypeFilter(tab.value)}
              className={`rounded-md px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                typeFilter === tab.value
                  ? 'bg-card text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {loadingPosts || loadingMedia ? (
        <CardGridSkeleton count={6} />
      ) : posts.length === 0 && photos.length === 0 ? (
        <EmptyState
          title={t('noResultsTitle')}
          description={t('noResultsDesc')}
        />
      ) : (
        <div className="space-y-12">
          {posts.length > 0 ? (
            <section className="space-y-6">
              <h2 className="font-editorial text-2xl font-semibold text-foreground">
                {t('navArticles')} ({formatNumber(posts.length, lang)})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                {posts.map((post) => (
                  <ArticleCard key={post._id} post={post} />
                ))}
              </div>
            </section>
          ) : null}

          {photos.length > 0 ? (
            <section className="space-y-6">
              <h2 className="font-editorial text-2xl font-semibold text-foreground">
                {t('photoGalleryTitle')} ({formatNumber(photos.length, lang)})
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {photos.map((photo, idx) => (
                  <button
                    key={photo._id}
                    type="button"
                    onClick={() => setLightboxIndex(idx)}
                    className="group overflow-hidden rounded-xl border border-border bg-card text-left cursor-pointer"
                  >
                    <div className="aspect-[4/3] overflow-hidden bg-secondary">
                      <MediaFallback
                        src={photo.url}
                        alt={l(photo, 'altText') || l(photo, 'title')}
                        fallbackTitle={l(photo, 'title')}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="p-3.5">
                      <p className="text-sm font-medium text-foreground line-clamp-1">{l(photo, 'title')}</p>
                      <p className="text-xs text-muted-foreground">{l(photo.category, 'name') || t('navPhotos')}</p>
                    </div>
                  </button>
                ))}
              </div>
              <LightboxModal
                items={photos}
                activeIndex={lightboxIndex}
                onClose={() => setLightboxIndex(null)}
                onNavigate={setLightboxIndex}
              />
            </section>
          ) : null}
        </div>
      )}
    </div>
  );
}
