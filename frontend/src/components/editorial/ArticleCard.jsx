'use client';

import Link from 'next/link';
import { motion } from 'motion/react';
import { Play, Images } from 'lucide-react';
import MediaFallback from './MediaFallback.jsx';
import { formatDate, formatNumber, getPostReadingTime } from '../../utils/formatters.js';
import { useLanguage } from '../../i18n/translations.js';

export default function ArticleCard({ post, variant = 'default' }) {
  const { lang, t, l } = useLanguage();
  const href = post.type === 'video' ? `/videos/${post.slug}` : `/articles/${post.slug}`;
  const categoryName = l(post.category, 'name') || t('brandName');
  const title = l(post, 'title');
  const excerpt = l(post, 'excerpt');
  const dateStr = formatDate(post.publishedAt || post.createdAt, lang);
  const readingMinutes = getPostReadingTime(post, lang);

  return (
    <motion.article
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="group flex flex-col border border-border bg-card rounded-xl overflow-hidden transition-colors hover:border-foreground/25"
    >
      <Link href={href} className="relative block aspect-[4/3] w-full overflow-hidden bg-secondary">
        <MediaFallback
          src={post.coverImage || post.videoThumbnail}
          alt={title}
          fallbackTitle={title}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        {post.type === 'video' ? (
          <div className="absolute inset-0 flex items-center justify-center bg-black/25 transition-colors group-hover:bg-black/35">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-background/95 text-foreground shadow-sm">
              <Play className="h-5 w-5 fill-current ml-0.5" />
            </span>
          </div>
        ) : null}
        {post.type === 'gallery' && post.galleryImages?.length > 0 ? (
          <div className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-md bg-black/75 px-2.5 py-1 text-xs font-medium text-white">
            <Images className="h-3.5 w-3.5" />
            <span className="tabular-nums">{formatNumber(post.galleryImages.length, lang)}</span>
          </div>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span className="font-medium text-primary">{categoryName}</span>
          {dateStr ? (
            <>
              <span aria-hidden="true">·</span>
              <span>{dateStr}</span>
            </>
          ) : null}
          {post.type === 'video' && post.videoDuration ? (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{post.videoDuration}</span>
            </>
          ) : (
            <>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {formatNumber(readingMinutes, lang)} {t('minRead')}
              </span>
            </>
          )}
        </div>

        <Link href={href} className="mt-2.5 block">
          <h3
            className={`font-editorial font-semibold leading-snug text-foreground group-hover:text-primary transition-colors text-balance ${
              variant === 'compact' ? 'text-lg' : 'text-xl'
            }`}
          >
            {title}
          </h3>
        </Link>

        {excerpt ? (
          <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
            {excerpt}
          </p>
        ) : null}

        <div className="mt-auto pt-4 flex items-center justify-between text-xs text-muted-foreground border-t border-border/60">
          <span>{post.authorName || 'Jahid Hasan'}</span>
          <span className="font-mono tabular-nums">
            {formatNumber(post.views || 0, lang)} {t('viewsLabel')}
          </span>
        </div>
      </div>
    </motion.article>
  );
}
