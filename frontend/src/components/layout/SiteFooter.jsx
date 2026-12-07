'use client';

import Link from 'next/link';
import { useDispatch, useSelector } from 'react-redux';
import { Sun, Moon, Search, Bookmark, ArrowUpRight, Globe } from 'lucide-react';
import { useGetSettingsQuery } from '../../services/apiSlice.js';
import { toggleTheme } from '../../store/slices/uiSlice.js';
import { sanitizeExternalUrl } from '../../utils/formatters.js';
import { useLanguage } from '../../i18n/translations.js';
import BrandLogo from './BrandLogo.jsx';

export default function SiteFooter() {
  const dispatch = useDispatch();
  const theme = useSelector((state) => state.ui.theme);
  const { data: settings } = useGetSettingsQuery();
  const { lang, t, l, toggleLanguage } = useLanguage();

  const rawName = l(settings, 'siteName');
  const siteName = !rawName || rawName === 'Meridian' ? t('brandName') : rawName;
  const tagline = l(settings, 'tagline') || t('heroSubtitleDefault');
  const social = settings?.socialLinks || {};

  const socialItems = [
    { label: 'X / Twitter', href: social.twitter },
    { label: 'Instagram', href: social.instagram },
    { label: 'YouTube', href: social.youtube },
    { label: 'GitHub', href: social.github },
    { label: 'LinkedIn', href: social.linkedin },
  ].filter((item) => item.href && item.href !== '#');

  return (
    <footer className="border-t border-border bg-card text-card-foreground">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5 space-y-4">
            <Link href="/" className="inline-flex items-center">
              <BrandLogo logoUrl={settings?.logoUrl} siteName={siteName} />
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">{tagline}</p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => dispatch(toggleTheme())}
                className="inline-flex items-center gap-2 rounded-md border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-secondary cursor-pointer"
              >
                {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
                {theme === 'dark' ? t('switchToLight') : t('switchToDark')}
              </button>
              <button
                type="button"
                onClick={toggleLanguage}
                className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-secondary cursor-pointer"
              >
                <Globe className="h-3.5 w-3.5" />
                {lang === 'bn' ? 'English' : 'বাংলা'}
              </button>
              <Link
                href="/search"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                <Search className="h-3.5 w-3.5" />
                {t('navSearch')}
              </Link>
              <Link
                href="/bookmarks"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                <Bookmark className="h-3.5 w-3.5" />
                {t('navSavedShort')}
              </Link>
            </div>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {t('footerSections')}
            </h3>
            <ul className="space-y-2 text-sm">
              <li><Link href="/articles" className="text-foreground/85 hover:text-primary transition-colors">{t('navArticles')}</Link></li>
              <li><Link href="/photos" className="text-foreground/85 hover:text-primary transition-colors">{t('photoGalleryTitle')}</Link></li>
              <li><Link href="/videos" className="text-foreground/85 hover:text-primary transition-colors">{t('navVideos')}</Link></li>
              <li><Link href="/search" className="text-foreground/85 hover:text-primary transition-colors">{t('footerExploreAll')}</Link></li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {t('footerPublication')}
            </h3>
            <ul className="space-y-2 text-sm">
              <li><Link href="/about" className="text-foreground/85 hover:text-primary transition-colors">{t('footerAboutUs')}</Link></li>
              <li><Link href="/contact" className="text-foreground/85 hover:text-primary transition-colors">{t('footerContactDesk')}</Link></li>
              <li><Link href="/login" className="text-foreground/85 hover:text-primary transition-colors">{t('footerSignIn')}</Link></li>
              <li><Link href="/admin" className="text-foreground/85 hover:text-primary transition-colors">{t('footerAdminStudio')}</Link></li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {t('footerChannels')}
            </h3>
            <ul className="space-y-2 text-sm">
              {socialItems.map((item) => (
                <li key={item.label}>
                  <a
                    href={sanitizeExternalUrl(item.href)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-foreground/85 hover:text-primary transition-colors"
                  >
                    {item.label}
                    <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between text-xs text-muted-foreground">
          <p suppressHydrationWarning>© {new Date().getUTCFullYear()} {siteName}. {t('footerCopyrightSuffix')}</p>
          <div className="flex items-center gap-5">
            <Link href="/sitemap.xml" className="hover:text-foreground transition-colors">{t('footerSitemap')}</Link>
            <Link href="/robots.txt" className="hover:text-foreground transition-colors">{t('footerRobots')}</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
