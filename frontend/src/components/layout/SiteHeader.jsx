'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSelector, useDispatch } from 'react-redux';
import { motion, useMotionValueEvent, useReducedMotion, useScroll } from 'motion/react';
import { Search, Sun, Moon, Bookmark, Globe } from 'lucide-react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { useGetSettingsQuery } from '../../services/apiSlice.js';
import { toggleTheme } from '../../store/slices/uiSlice.js';
import { useLanguage } from '../../i18n/translations.js';
import BrandLogo from './BrandLogo.jsx';

function AnimatedHamburgerIcon({ open }) {
  const shouldReduceMotion = useReducedMotion();
  const transition = shouldReduceMotion
    ? { duration: 0 }
    : { type: 'spring', stiffness: 360, damping: 26 };

  return (
    <span aria-hidden="true" className="relative flex h-4 w-5 flex-col items-center justify-center">
      <motion.span
        animate={open ? { rotate: 45, y: 0 } : { rotate: 0, y: -5 }}
        transition={transition}
        className="absolute h-[1.75px] w-5 rounded-full bg-current origin-center"
      />
      <motion.span
        animate={open ? { opacity: 0, scaleX: 0.4 } : { opacity: 1, scaleX: 1 }}
        transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.15 }}
        className="absolute h-[1.75px] w-5 rounded-full bg-current origin-center"
      />
      <motion.span
        animate={open ? { rotate: -45, y: 0 } : { rotate: 0, y: 5 }}
        transition={transition}
        className="absolute h-[1.75px] w-5 rounded-full bg-current origin-center"
      />
    </span>
  );
}

export default function SiteHeader() {
  const pathname = usePathname();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const theme = useSelector((state) => state.ui.theme);
  const { data: settings } = useGetSettingsQuery();
  const { lang, t, l, setLanguage } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, 'change', (latest) => {
    const nextScrolled = latest > 18;
    if (nextScrolled !== isScrolled) {
      setIsScrolled(nextScrolled);
    }
  });

  const rawName = l(settings, 'siteName');
  const siteName = !rawName || rawName === 'Meridian' ? t('brandName') : rawName;
  const isAdminOrEditor = user && ['admin', 'editor'].includes(user.role);

  const navLinks = [
    { href: '/articles', label: t('navArticles') },
    { href: '/photos', label: t('navPhotos') },
    { href: '/videos', label: t('navVideos') },
    { href: '/about', label: t('navAbout') },
    { href: '/contact', label: t('navContact') },
  ];

  return (
    <header className="sticky top-0 z-40 h-16 w-full">
      {/* Unscrolled full-width glass backdrop */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 border-b border-border/75 bg-background/78 backdrop-blur-xl transition-opacity duration-300 ${
          isScrolled ? 'md:opacity-0 opacity-100 shadow-sm' : 'opacity-100'
        }`}
      />

      {/* Scrolled desktop floating 3D glass dock */}
      <div className="mx-auto h-full max-w-7xl md:px-4 lg:px-6">
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className={`relative flex h-16 items-center justify-between gap-4 lg:gap-8 px-4 sm:px-6 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            isScrolled
              ? 'md:translate-y-2 md:rounded-2xl md:border md:border-white/35 dark:md:border-white/12 md:bg-background/78 md:backdrop-blur-2xl md:shadow-[0_18px_40px_-14px_rgba(15,23,42,0.22),0_4px_14px_-4px_rgba(29,78,216,0.12),inset_0_1px_0_rgba(255,255,255,0.55)] dark:md:shadow-[0_20px_44px_-12px_rgba(0,0,0,0.72),0_0_24px_-10px_rgba(59,130,246,0.28),inset_0_1px_0_rgba(255,255,255,0.10)] nav-3d-suspended'
              : 'md:translate-y-0 md:rounded-none md:border md:border-transparent'
          }`}
        >
          {/* Subtle top specular glass hairline when floating */}
          <span
            aria-hidden="true"
            className={`pointer-events-none hidden md:block absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-primary/35 to-transparent transition-opacity duration-300 ${
              isScrolled ? 'opacity-100' : 'opacity-0'
            }`}
          />

          {/* Zone 1: 3D Official Website Logo & Brand Wordmark */}
          <Link
            href="/"
            className="relative z-10 inline-flex items-center shrink-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <BrandLogo logoUrl={settings?.logoUrl} siteName={siteName} />
          </Link>

          {/* Zone 2: 3D Perspective Navigation Links */}
          <nav
            aria-label="Primary Navigation"
            className="nav-3d-perspective hidden md:flex items-center gap-1 lg:gap-2 text-sm font-medium text-muted-foreground"
          >
            {navLinks.map((item) => {
              const active = pathname === item.href || pathname?.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`group/navlink relative inline-flex items-center px-3 py-2 rounded-lg whitespace-nowrap shrink-0 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    active ? 'text-foreground font-semibold' : 'hover:text-foreground'
                  }`}
                >
                  {/* Soft ambient hover glow plate */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-lg bg-primary/[0.06] dark:bg-primary/[0.12] opacity-0 transition-opacity duration-200 group-hover/navlink:opacity-100"
                  />

                  {/* Subtle 3D lift text */}
                  <motion.span
                    whileHover={
                      shouldReduceMotion
                        ? undefined
                        : { y: -1.5, rotateX: 8, scale: 1.03 }
                    }
                    whileTap={shouldReduceMotion ? undefined : { y: 0, scale: 0.98 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                    style={{ transformStyle: 'preserve-3d' }}
                    className="relative z-10 inline-block"
                  >
                    {item.label}
                  </motion.span>

                  {/* Active glowing underline indicator (shared layout motion) */}
                  {active ? (
                    <motion.span
                      layoutId="navbar-active-underline"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className="pointer-events-none absolute inset-x-3 bottom-0.5 h-[2px] rounded-full bg-gradient-to-r from-primary/65 via-primary to-blue-400 shadow-[0_2px_10px_rgba(37,99,235,0.55)]"
                    />
                  ) : (
                    /* Center-out glowing hover underline */
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-3 bottom-0.5 h-[2px] origin-center scale-x-0 rounded-full bg-gradient-to-r from-transparent via-primary/85 to-transparent opacity-0 transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/navlink:scale-x-100 group-hover/navlink:opacity-100"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Zone 3: Language Switcher + Primary Action + Mobile Hamburger */}
          <div className="relative z-10 flex items-center gap-2.5 shrink-0">
            <div
              role="group"
              aria-label={t('languageLabel')}
              className="relative inline-flex items-center rounded-lg border border-border/80 bg-secondary/75 p-0.5 text-xs font-medium backdrop-blur-sm shadow-inner"
            >
              {['bn', 'en'].map((code) => {
                const selected = lang === code;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setLanguage(code)}
                    aria-pressed={selected}
                    className={`relative rounded-md px-2.5 py-1 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                      selected ? 'text-foreground font-semibold' : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {selected ? (
                      <motion.span
                        layoutId="navbar-lang-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                        className="absolute inset-0 rounded-md bg-background shadow-[0_2px_8px_rgba(15,23,42,0.10)] ring-1 ring-border/70"
                      />
                    ) : null}
                    <span className="relative z-10">{code === 'bn' ? 'বাংলা' : 'EN'}</span>
                  </button>
                );
              })}
            </div>

            <Link
              href={isAdminOrEditor ? '/admin' : user ? '/bookmarks' : '/admin'}
              className="hidden md:inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2 text-xs font-medium text-primary-foreground shadow-[0_6px_16px_-4px_rgba(29,78,216,0.45),inset_0_1px_0_rgba(255,255,255,0.28)] transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:bg-primary/95 hover:shadow-[0_10px_22px_-4px_rgba(29,78,216,0.55),inset_0_1px_0_rgba(255,255,255,0.36)] active:translate-y-0 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              {isAdminOrEditor ? t('navStudio') : user ? t('navSaved') : t('navStudio')}
            </Link>

            <div className="md:hidden">
              <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                <SheetTrigger
                  render={
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={t('navMenu')}
                      aria-expanded={mobileOpen}
                      className="h-11 w-11 rounded-lg hover:bg-secondary/80"
                    />
                  }
                >
                  <AnimatedHamburgerIcon open={mobileOpen} />
                </SheetTrigger>
                <SheetContent side="right" className="w-72 border-l border-border/80 bg-background/95 backdrop-blur-xl">
                  <SheetHeader>
                    <SheetTitle className="text-left">
                      <BrandLogo logoUrl={settings?.logoUrl} siteName={siteName} size="sm" interactive={false} />
                    </SheetTitle>
                  </SheetHeader>
                  <div className="mt-6 flex flex-col gap-2">
                    {navLinks.map((item, idx) => {
                      const active = pathname === item.href || pathname?.startsWith(`${item.href}/`);
                      return (
                        <motion.div
                          key={item.href}
                          initial={shouldReduceMotion ? false : { opacity: 0, x: 14 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{
                            delay: shouldReduceMotion ? 0 : idx * 0.04,
                            duration: 0.25,
                            ease: [0.16, 1, 0.3, 1],
                          }}
                        >
                          <Link
                            href={item.href}
                            onClick={() => setMobileOpen(false)}
                            className={`flex items-center justify-between rounded-lg px-2.5 py-2.5 text-base font-medium transition-colors ${
                              active
                                ? 'bg-primary/10 text-primary font-semibold'
                                : 'text-foreground hover:bg-secondary/60 hover:text-primary'
                            }`}
                          >
                            <span>{item.label}</span>
                            {active ? (
                              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-primary" />
                            ) : null}
                          </Link>
                        </motion.div>
                      );
                    })}

                    <Link
                      href="/search"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2.5 rounded-lg px-2.5 py-2.5 text-base font-medium text-foreground hover:bg-secondary/60 hover:text-primary transition-colors"
                    >
                      <Search className="h-4 w-4" />
                      {t('navSearch')}
                    </Link>
                    <Link
                      href="/bookmarks"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2.5 rounded-lg px-2.5 py-2.5 text-base font-medium text-foreground hover:bg-secondary/60 hover:text-primary transition-colors"
                    >
                      <Bookmark className="h-4 w-4" />
                      {t('navSaved')}
                    </Link>

                    <div className="my-2 border-t border-border pt-4 flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                        <Globe className="h-3.5 w-3.5" />
                        {t('languageLabel')}
                      </span>
                      <div className="inline-flex items-center rounded-md border border-border bg-secondary/70 p-0.5 text-xs font-medium">
                        <button
                          type="button"
                          onClick={() => setLanguage('bn')}
                          className={`rounded-sm px-2.5 py-1 cursor-pointer ${
                            lang === 'bn' ? 'bg-background text-foreground shadow-xs font-semibold' : 'text-muted-foreground'
                          }`}
                        >
                          বাংলা
                        </button>
                        <button
                          type="button"
                          onClick={() => setLanguage('en')}
                          className={`rounded-sm px-2.5 py-1 cursor-pointer ${
                            lang === 'en' ? 'bg-background text-foreground shadow-xs font-semibold' : 'text-muted-foreground'
                          }`}
                        >
                          EN
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pb-2">
                      <span className="text-sm text-muted-foreground">{t('appearance')}</span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => dispatch(toggleTheme())}
                        className="gap-2"
                      >
                        {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                        {theme === 'dark' ? t('lightMode') : t('darkMode')}
                      </Button>
                    </div>

                    <Link
                      href="/admin"
                      onClick={() => setMobileOpen(false)}
                      className="mt-2 inline-flex w-full items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground shadow-[0_6px_16px_-4px_rgba(29,78,216,0.45)]"
                    >
                      {isAdminOrEditor ? t('navOpenStudio') : t('navEditorialStudio')}
                    </Link>
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </motion.div>
      </div>
    </header>
  );
}
