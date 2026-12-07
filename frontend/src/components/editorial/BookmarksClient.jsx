'use client';

import { useSyncExternalStore } from 'react';
import { useGetBookmarksQuery } from '../../services/apiSlice.js';
import { getVisitorKey } from '../../utils/formatters.js';
import { useLanguage } from '../../i18n/translations.js';
import ArticleCard from './ArticleCard.jsx';
import { CardGridSkeleton } from './LoadingSkeletons.jsx';
import EmptyState from './EmptyState.jsx';

const emptySubscribe = () => () => {};

export default function BookmarksClient() {
  const { t } = useLanguage();
  const visitorKey = useSyncExternalStore(emptySubscribe, getVisitorKey, () => '');
  const { data: bookmarks = [], isLoading } = useGetBookmarksQuery(visitorKey, { skip: !visitorKey });

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <div className="border-b border-border pb-8 space-y-3">
        <p className="text-xs font-medium uppercase tracking-wider text-primary">{t('bookmarksEyebrow')}</p>
        <h1 className="font-editorial text-4xl font-semibold tracking-tight text-foreground">
          {t('bookmarksTitle')}
        </h1>
        <p className="max-w-2xl text-base text-muted-foreground">
          {t('bookmarksSubtitle')}
        </p>
      </div>

      {isLoading || !visitorKey ? (
        <CardGridSkeleton count={3} />
      ) : bookmarks.length === 0 ? (
        <EmptyState
          title={t('bookmarksEmptyTitle')}
          description={t('bookmarksEmptyDesc')}
          actionHref="/articles"
          actionLabel={t('browseStoriesCta')}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {bookmarks.map((item) => (
            <ArticleCard key={item._id} post={item.post} />
          ))}
        </div>
      )}
    </div>
  );
}
