'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useGetPostsQuery, useGetCategoriesQuery } from '../../services/apiSlice.js';
import { useLanguage } from '../../i18n/translations.js';
import { formatNumber } from '../../utils/formatters.js';
import ArticleCard from './ArticleCard.jsx';
import { CardGridSkeleton } from './LoadingSkeletons.jsx';
import EmptyState from './EmptyState.jsx';

export default function ArticlesListClient() {
  const { lang, t, l } = useLanguage();
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get('category') || '';

  const [selectedCategory, setSelectedCategory] = useState(null);
  const [typeFilter, setTypeFilter] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);

  const category = selectedCategory !== null ? selectedCategory : initialCategory;

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const { data: categories = [] } = useGetCategoriesQuery();
  const { data, isLoading, isFetching } = useGetPostsQuery({
    page,
    limit: 9,
    ...(category ? { category } : {}),
    ...(typeFilter ? { type: typeFilter } : {}),
    ...(debouncedSearch ? { search: debouncedSearch } : {}),
  });

  const posts = data?.items || [];
  const totalPages = data?.totalPages || 1;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <div className="border-b border-border pb-8 space-y-3">
        <p className="text-xs font-medium uppercase tracking-wider text-primary">{t('articlesEyebrow')}</p>
        <h1 className="font-editorial text-4xl font-semibold tracking-tight text-foreground">
          {t('articlesTitle')}
        </h1>
        <p className="max-w-2xl text-base text-muted-foreground">
          {t('articlesSubtitle')}
        </p>
      </div>

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('');
              setPage(1);
            }}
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
              onClick={() => {
                setSelectedCategory(cat.slug);
                setPage(1);
              }}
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

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 rounded-lg bg-secondary p-1">
            {[
              { value: '', label: t('allTypes') },
              { value: 'article', label: t('typeArticle') },
              { value: 'gallery', label: t('typeGallery') },
              { value: 'photo', label: t('typePhoto') },
              { value: 'video', label: t('navVideos') },
            ].map((tab) => (
              <button
                key={tab.value || 'all'}
                type="button"
                onClick={() => {
                  setTypeFilter(tab.value);
                  setPage(1);
                }}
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

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder={t('searchPlaceholder')}
              className="pl-9 h-9"
            />
          </div>
        </div>
      </div>

      {isLoading || isFetching ? (
        <CardGridSkeleton count={6} />
      ) : posts.length === 0 ? (
        <EmptyState
          title={t('noResultsTitle')}
          description={t('noResultsDesc')}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {posts.map((post) => (
              <ArticleCard key={post._id} post={post} />
            ))}
          </div>

          {totalPages > 1 ? (
            <div className="flex items-center justify-between border-t border-border pt-6">
              <p className="text-xs text-muted-foreground tabular-nums">
                {t('pageOf')} {formatNumber(page, lang)} {t('ofLabel')} {formatNumber(totalPages, lang)} · {formatNumber(data?.total || 0, lang)} {t('entriesLabel')}
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  {t('previousPage')}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  {t('nextPage')}
                </Button>
              </div>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
