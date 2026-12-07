'use client';

import Link from 'next/link';
import { useGetSettingsQuery, useGetCategoriesQuery } from '../../services/apiSlice.js';
import { useLanguage } from '../../i18n/translations.js';
import { formatNumber } from '../../utils/formatters.js';
import MediaFallback from './MediaFallback.jsx';
import NewsletterBox from './NewsletterBox.jsx';

export default function AboutClient() {
  const { lang, t, l } = useLanguage();
  const { data: settings } = useGetSettingsQuery();
  const { data: categories = [] } = useGetCategoriesQuery();

  const siteName = l(settings, 'siteName') || t('brandName');
  const aboutTitle = l(settings, 'aboutTitle') || t('aboutDefaultTitle');
  const aboutSubtitle = l(settings, 'aboutSubtitle') || t('aboutDefaultSubtitle');
  const aboutBody = l(settings, 'aboutBody');

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8 space-y-16">
      <div className="space-y-5 border-b border-border pb-10">
        <p className="text-xs font-medium uppercase tracking-wider text-primary">
          {t('aboutEyebrow')} · {siteName}
        </p>
        <h1 className="font-editorial text-4xl sm:text-5xl font-semibold tracking-tight leading-[1.15] text-foreground text-balance">
          {aboutTitle}
        </h1>
        <p className="text-lg leading-relaxed text-muted-foreground max-w-3xl">
          {aboutSubtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-7 space-y-5 text-base leading-relaxed text-foreground/90 whitespace-pre-line">
          {aboutBody}
        </div>
        <div className="lg:col-span-5 space-y-6">
          <div className="overflow-hidden rounded-xl border border-border bg-secondary">
            <MediaFallback
              src="/images/article_design_craft.jpg"
              alt={siteName}
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
          <div className="rounded-xl border border-border bg-card p-6 space-y-4">
            <h2 className="font-editorial text-xl font-semibold text-foreground">{t('popularCategories')}</h2>
            <div className="divide-y divide-border">
              {categories.map((cat) => (
                <Link
                  key={cat._id}
                  href={`/articles?category=${encodeURIComponent(cat.slug)}`}
                  className="flex items-center justify-between py-2.5 text-sm hover:text-primary transition-colors"
                >
                  <span className="font-medium">{l(cat, 'name')}</span>
                  <span className="font-mono text-xs tabular-nums text-muted-foreground">
                    {formatNumber(cat.postCount || 0, lang)} {t('storiesUnit')}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      <NewsletterBox />
    </div>
  );
}
