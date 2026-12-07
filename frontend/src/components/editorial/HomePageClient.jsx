'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import { ArrowRight, Play, Search, Images, Compass, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  useGetSettingsQuery,
  useGetPostsQuery,
  useGetCategoriesQuery,
  useGetMediaQuery,
} from '../../services/apiSlice.js';
import { useLanguage } from '../../i18n/translations.js';
import { formatNumber, getPostReadingTime } from '../../utils/formatters.js';
import Hero3DStage from './Hero3DStage.jsx';
import MediaFallback from './MediaFallback.jsx';
import ArticleCard from './ArticleCard.jsx';
import LightboxModal from './LightboxModal.jsx';
import NewsletterBox from './NewsletterBox.jsx';
import { HomeFeedSkeleton } from './LoadingSkeletons.jsx';
import EmptyState from './EmptyState.jsx';

export default function HomePageClient() {
  const router = useRouter();
  const { lang, t, l } = useLanguage();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const { data: settings, isLoading: settingsLoading } = useGetSettingsQuery();
  const {
    data: postsData,
    isLoading: postsLoading,
    isError: postsError,
    refetch: refetchPosts,
  } = useGetPostsQuery({
    limit: 24,
    ...(selectedCategory ? { category: selectedCategory } : {}),
  });
  const { data: categories = [] } = useGetCategoriesQuery();
  const { data: mediaData } = useGetMediaQuery({ type: 'image', limit: 8 });

  const posts = postsData?.items || [];
  const photos = mediaData?.items || [];

  const featuredPosts = posts.filter((p) => p.featured && p.type !== 'video').slice(0, 3);
  const featuredList = featuredPosts.length > 0 ? featuredPosts : posts.filter((p) => p.type !== 'video').slice(0, 3);
  const latestArticles = posts.filter((p) => p.type !== 'video').slice(0, 6);
  const trendingPosts = posts.filter((p) => p.trending).slice(0, 5);
  const videoPosts = posts.filter((p) => p.type === 'video').slice(0, 3);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchTerm.trim();
    router.push(q ? `/search?q=${encodeURIComponent(q)}` : '/search');
  };

  const showFeatured = settings?.featuredSectionEnabled !== false;
  const showTrending = settings?.trendingSectionEnabled !== false;
  const showVideos = settings?.videosSectionEnabled !== false;
  const showGallery = settings?.gallerySectionEnabled !== false;
  const showNewsletter = settings?.newsletterSectionEnabled !== false;

  const heroEyebrow = l(settings, 'heroEyebrow') || t('heroEyebrowDefault');
  const heroTitle = l(settings, 'heroTitle') || t('heroTitleDefault');
  const heroSubtitle = l(settings, 'heroSubtitle') || t('heroSubtitleDefault');

  return (
    <div className="space-y-20 pb-20">
      {/* 1. Cinematic 3D Animated Video + Three.js Hero Section */}
      <section
        aria-label="Jahid Daily Blog Hero"
        className="relative isolate w-full overflow-hidden bg-[#09090B] text-white border-b border-white/10"
      >
        <video
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster="/images/hero_3d_poster.jpg"
          aria-hidden="true"
          className="absolute inset-0 z-0 h-full w-full object-cover opacity-55 scale-[1.02]"
        >
          <source src="/media/hero_3d_editorial.mp4" type="video/mp4" />
        </video>

        <div
          aria-hidden="true"
          className="absolute inset-0 z-[5] bg-[radial-gradient(ellipse_at_72%_40%,rgba(29,78,216,0.22),transparent_55%),radial-gradient(ellipse_at_88%_78%,rgba(217,119,6,0.14),transparent_50%)]"
        />

        <div className="hidden md:block">
          <Hero3DStage />
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[15] bg-gradient-to-r from-[#09090B]/95 via-[#09090B]/80 to-[#09090B]/30"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[15] bg-gradient-to-t from-[#09090B] via-transparent to-[#09090B]/45"
        />

        {/* Minimal Bilingual Editorial Hero Copy */}
        <div className="pointer-events-none relative z-20 mx-auto flex min-h-[540px] lg:min-h-[620px] max-w-7xl items-center px-4 py-20 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-xl space-y-6"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-400">
              {heroEyebrow}
            </p>
            <h1 className="font-editorial text-4xl sm:text-6xl font-semibold tracking-tight leading-[1.1] text-white text-balance">
              {heroTitle}
            </h1>
            <p className="text-base sm:text-lg leading-relaxed text-zinc-300 max-w-md">
              {heroSubtitle}
            </p>
            <div className="pointer-events-auto flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                href="/articles"
                className="inline-flex items-center gap-2 rounded-md bg-primary px-6 py-3 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 whitespace-nowrap shrink-0"
              >
                <span>{t('heroPrimaryCta')}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/videos"
                className="inline-flex items-center gap-2 rounded-md border border-white/25 bg-white/10 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-white/20 whitespace-nowrap shrink-0"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>{t('heroSecondaryCta')}</span>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Main Dynamic Editorial Sections */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-20">
        {settingsLoading && postsLoading ? (
          <HomeFeedSkeleton />
        ) : postsError ? (
          <div className="rounded-xl border border-border bg-card p-10 text-center space-y-4">
            <h2 className="font-editorial text-2xl font-semibold text-foreground">
              {lang === 'bn' ? 'এই মুহূর্তে পোস্টগুলো লোড করা যাচ্ছে না' : 'Unable to load stories right now'}
            </h2>
            <p className="text-sm text-muted-foreground">
              {lang === 'bn' ? 'দয়া করে পুনরায় চেষ্টা করুন।' : 'Please verify the backend connection and try refreshing the feed.'}
            </p>
            <Button type="button" onClick={() => refetchPosts()} variant="outline" className="gap-2">
              <RefreshCw className="h-4 w-4" />
              <span>{lang === 'bn' ? 'আবার চেষ্টা করুন' : 'Retry'}</span>
            </Button>
          </div>
        ) : (
          <>
            {/* Search & Category Filter Toolbar */}
            <section aria-label="Archive Filter" className="border-y border-border py-5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
                  <button
                    type="button"
                    onClick={() => setSelectedCategory('')}
                    className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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
                      className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        selectedCategory === cat.slug
                          ? 'bg-foreground text-background'
                          : 'bg-secondary text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {l(cat, 'name')}
                    </button>
                  ))}
                </div>

                <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 w-full md:w-80 shrink-0">
                  <div className="relative flex-1">
                    <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      type="search"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder={t('searchPlaceholder')}
                      aria-label={t('navSearch')}
                      className="pl-9 h-9"
                    />
                  </div>
                  <Button type="submit" variant="outline" size="sm" className="h-9 whitespace-nowrap shrink-0">
                    {lang === 'bn' ? 'খুঁজুন' : 'Search'}
                  </Button>
                </form>
              </div>
            </section>

            {/* 2. Featured Stories */}
            {showFeatured ? (
              <section aria-label="Featured Stories" className="space-y-8">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-primary">{t('featuredBadge')}</p>
                    <h2 className="mt-1 font-editorial text-3xl font-semibold tracking-tight text-foreground">
                      {t('featuredTitle')}
                    </h2>
                  </div>
                  <Link href="/articles" className="text-sm font-medium text-primary hover:underline whitespace-nowrap shrink-0">
                    {t('viewAllArticles')}
                  </Link>
                </div>

                {featuredList.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                    {featuredList.map((post) => (
                      <ArticleCard key={post._id} post={post} />
                    ))}
                  </div>
                ) : (
                  <EmptyState
                    title={t('noResultsTitle')}
                    description={t('noResultsDesc')}
                  />
                )}
              </section>
            ) : null}

            {/* 3. Recent Posts + Popular Posts & Popular Categories */}
            <section aria-label="Recent Posts and Popular Stories" className="grid grid-cols-1 lg:grid-cols-12 gap-10">
              <div className="lg:col-span-8 space-y-6">
                <div className="flex items-end justify-between border-b border-border pb-4">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-primary">{t('recentBadge')}</p>
                    <h2 className="mt-1 font-editorial text-2xl font-semibold text-foreground">{t('recentTitle')}</h2>
                  </div>
                  <Link href="/articles" className="text-xs font-medium text-muted-foreground hover:text-foreground">
                    {t('exploreAllArchive')}
                  </Link>
                </div>

                {latestArticles.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {latestArticles.map((post) => (
                      <ArticleCard key={post._id} post={post} variant="compact" />
                    ))}
                  </div>
                ) : (
                  <EmptyState title={t('emptyTitleDefault')} description={t('emptyDescDefault')} />
                )}
              </div>

              <aside className="lg:col-span-4 space-y-8">
                {showTrending ? (
                  <div className="space-y-5">
                    <div className="border-b border-border pb-4">
                      <p className="text-xs font-medium uppercase tracking-wider text-primary">{t('trendingBadge')}</p>
                      <h2 className="mt-1 font-editorial text-2xl font-semibold text-foreground">{t('trendingTitle')}</h2>
                    </div>
                    <div className="divide-y divide-border rounded-xl border border-border bg-card px-5">
                      {(trendingPosts.length > 0 ? trendingPosts : posts.slice(0, 4)).map((item, idx) => {
                        const href = item.type === 'video' ? `/videos/${item.slug}` : `/articles/${item.slug}`;
                        return (
                          <Link key={item._id} href={href} className="group block py-4 space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                              <span className="font-mono tabular-nums text-primary font-medium">
                                {String(idx + 1).padStart(2, '0')}.
                              </span>
                              <span>{l(item.category, 'name') || t('brandName')}</span>
                              <span aria-hidden="true">·</span>
                              <span className="tabular-nums">
                                {formatNumber(getPostReadingTime(item, lang), lang)} {t('minRead')}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="tabular-nums">
                                {formatNumber(item.views || 0, lang)} {t('viewsLabel')}
                              </span>
                            </div>
                            <h3 className="font-editorial text-base font-semibold leading-snug text-foreground group-hover:text-primary transition-colors">
                              {l(item, 'title')}
                            </h3>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                ) : null}

                {/* Popular Categories */}
                <div className="rounded-xl border border-border bg-card p-5 space-y-4">
                  <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                    <Compass className="h-4 w-4 text-primary" />
                    <span>{t('popularCategories')}</span>
                  </div>
                  <div className="divide-y divide-border">
                    {categories.map((cat) => (
                      <Link
                        key={cat._id}
                        href={`/articles?category=${encodeURIComponent(cat.slug)}`}
                        className="flex items-center justify-between py-2.5 text-sm hover:text-primary transition-colors"
                      >
                        <span className="font-medium">{l(cat, 'name')}</span>
                        <span className="font-mono text-xs tabular-nums text-muted-foreground">
                          {formatNumber(cat.postCount || 0, lang)}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              </aside>
            </section>

            {/* 4. Photo Gallery Showcase */}
            {showGallery && photos.length > 0 ? (
              <section aria-label="Photo Gallery" className="space-y-8">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-primary">{t('visualArchiveBadge')}</p>
                    <h2 className="mt-1 font-editorial text-3xl font-semibold tracking-tight text-foreground">
                      {t('photoGalleryTitle')}
                    </h2>
                  </div>
                  <Link href="/photos" className="text-sm font-medium text-primary hover:underline whitespace-nowrap shrink-0">
                    {t('openFullGallery')}
                  </Link>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {photos.slice(0, 4).map((photo, idx) => (
                    <button
                      key={photo._id}
                      type="button"
                      onClick={() => setLightboxIndex(idx)}
                      className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-border bg-secondary text-left cursor-pointer"
                    >
                      <MediaFallback
                        src={photo.url}
                        alt={l(photo, 'altText') || l(photo, 'title')}
                        fallbackTitle={l(photo, 'title')}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-85 group-hover:opacity-100 transition-opacity" />
                      <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
                        <p className="text-xs text-white/75 flex items-center gap-1.5">
                          <Images className="h-3.5 w-3.5" />
                          <span>{l(photo.category, 'name') || t('navPhotos')}</span>
                        </p>
                        <p className="mt-0.5 text-sm font-medium line-clamp-1">{l(photo, 'title')}</p>
                      </div>
                    </button>
                  ))}
                </div>

                <LightboxModal
                  items={photos.slice(0, 4)}
                  activeIndex={lightboxIndex}
                  onClose={() => setLightboxIndex(null)}
                  onNavigate={setLightboxIndex}
                />
              </section>
            ) : null}

            {/* 5. Featured Videos */}
            {showVideos && videoPosts.length > 0 ? (
              <section aria-label="Featured Videos" className="space-y-8">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-primary">{t('motionReelBadge')}</p>
                    <h2 className="mt-1 font-editorial text-3xl font-semibold tracking-tight text-foreground">
                      {t('featuredVideosTitle')}
                    </h2>
                  </div>
                  <Link href="/videos" className="text-sm font-medium text-primary hover:underline whitespace-nowrap shrink-0">
                    {t('allVideosLink')}
                  </Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                  {videoPosts.map((vid) => (
                    <Link
                      key={vid._id}
                      href={`/videos/${vid.slug}`}
                      className="group overflow-hidden rounded-xl border border-border bg-card transition-colors hover:border-foreground/25"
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
                      <div className="p-5 space-y-2">
                        <p className="text-xs text-muted-foreground">
                          {l(vid.category, 'name') || t('navVideos')} · {vid.authorName || t('brandName')}
                        </p>
                        <h3 className="font-editorial text-lg font-semibold leading-snug text-foreground group-hover:text-primary transition-colors">
                          {l(vid, 'title')}
                        </h3>
                        {l(vid, 'excerpt') ? (
                          <p className="line-clamp-2 text-sm text-muted-foreground">{l(vid, 'excerpt')}</p>
                        ) : null}
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            ) : null}

            {/* 8. Newsletter Subscription */}
            {showNewsletter ? <NewsletterBox /> : null}
          </>
        )}
      </div>
    </div>
  );
}
