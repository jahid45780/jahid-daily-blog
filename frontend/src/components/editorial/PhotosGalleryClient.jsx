'use client';

import { useState } from 'react';
import { Expand } from 'lucide-react';
import { useGetMediaQuery, useGetCategoriesQuery } from '../../services/apiSlice.js';
import { useLanguage } from '../../i18n/translations.js';
import MediaFallback from './MediaFallback.jsx';
import LightboxModal from './LightboxModal.jsx';
import { CardGridSkeleton } from './LoadingSkeletons.jsx';
import EmptyState from './EmptyState.jsx';

export default function PhotosGalleryClient() {
  const { t, l } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState('');
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const { data: categories = [] } = useGetCategoriesQuery();
  const { data, isLoading } = useGetMediaQuery({
    type: 'image',
    limit: 48,
    ...(selectedCategory ? { category: selectedCategory } : {}),
  });

  const photos = data?.items || [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <div className="border-b border-border pb-8 space-y-3">
        <p className="text-xs font-medium uppercase tracking-wider text-primary">{t('photosEyebrow')}</p>
        <h1 className="font-editorial text-4xl font-semibold tracking-tight text-foreground">
          {t('photosTitle')}
        </h1>
        <p className="max-w-2xl text-base text-muted-foreground">
          {t('photosSubtitle')}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setSelectedCategory('')}
          className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
            selectedCategory === ''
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
            onClick={() => setSelectedCategory(cat.slug)}
            className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              selectedCategory === cat.slug
                ? 'bg-foreground text-background'
                : 'bg-secondary text-muted-foreground hover:text-foreground'
            }`}
          >
            {l(cat, 'name')}
          </button>
        ))}
      </div>

      {isLoading ? (
        <CardGridSkeleton count={6} />
      ) : photos.length === 0 ? (
        <EmptyState
          title={t('emptyTitleDefault')}
          description={t('emptyDescDefault')}
          actionHref="/admin"
          actionLabel={t('navOpenStudio')}
        />
      ) : (
        <>
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
            {photos.map((photo, idx) => (
              <button
                key={photo._id}
                type="button"
                onClick={() => setLightboxIndex(idx)}
                className="group relative block w-full break-inside-avoid overflow-hidden rounded-xl border border-border bg-card text-left cursor-pointer"
              >
                <div className="relative overflow-hidden bg-secondary">
                  <MediaFallback
                    src={photo.url}
                    alt={l(photo, 'altText') || l(photo, 'title')}
                    fallbackTitle={l(photo, 'title')}
                    className="w-full h-auto object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                  <span className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-md bg-black/65 text-white opacity-0 transition-opacity group-hover:opacity-100">
                    <Expand className="h-4 w-4" />
                  </span>
                </div>
                <div className="p-4 space-y-1">
                  <p className="text-xs text-primary font-medium">{l(photo.category, 'name') || t('navPhotos')}</p>
                  <h2 className="font-editorial text-lg font-semibold text-foreground">{l(photo, 'title')}</h2>
                  {l(photo, 'caption') ? (
                    <p className="text-xs text-muted-foreground line-clamp-2">{l(photo, 'caption')}</p>
                  ) : null}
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
        </>
      )}
    </div>
  );
}
