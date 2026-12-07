import type { Metadata } from 'next';
import {
  Fraunces,
  Plus_Jakarta_Sans,
  JetBrains_Mono,
  Noto_Sans_Bengali,
  Noto_Serif_Bengali,
} from 'next/font/google';
import './globals.css';
import AppProviders from '@/frontend/src/components/providers/AppProviders.jsx';

const fraunces = Fraunces({
  subsets: ['latin'],
  weight: ['400', '600', '700'],
  variable: '--font-fraunces',
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-jetbrains',
  display: 'swap',
});

const notoSansBengali = Noto_Sans_Bengali({
  subsets: ['bengali'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-bengali-sans',
  display: 'swap',
});

const notoSerifBengali = Noto_Serif_Bengali({
  subsets: ['bengali'],
  weight: ['400', '600', '700'],
  variable: '--font-bengali-serif',
  display: 'swap',
});

const appUrl =
  process.env.APP_URL && process.env.APP_URL !== 'MY_APP_URL'
    ? process.env.APP_URL
    : 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: 'Jahid Daily Blog — জাহিদ ডেইলি ব্লগ | Stories, Photos & Videos',
    template: '%s — Jahid Daily Blog',
  },
  description:
    'Jahid Daily Blog (জাহিদ ডেইলি ব্লগ) — Personal blog sharing daily stories, articles, photography galleries, and documentary videos in Bangla and English.',
  openGraph: {
    type: 'website',
    siteName: 'Jahid Daily Blog',
    title: 'Jahid Daily Blog — জাহিদ ডেইলি ব্লগ',
    description:
      'Discover ideas, moments, and stories worth sharing across essays, curated photography galleries, and documentary videos.',
    images: [{ url: '/images/hero_3d_poster.jpg', width: 1280, height: 720, alt: 'Jahid Daily Blog' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Jahid Daily Blog — জাহিদ ডেইলি ব্লগ',
    description:
      'Discover ideas, moments, and stories worth sharing across essays, curated photography galleries, and documentary videos.',
    images: ['/images/hero_3d_poster.jpg'],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Jahid Daily Blog',
    alternateName: 'জাহিদ ডেইলি ব্লগ',
    inLanguage: ['bn', 'en'],
    url: appUrl,
    description:
      'Jahid Daily Blog — Personal blog and media sharing platform publishing articles, photo galleries, and documentary videos in Bangla and English.',
  };

  return (
    <html
      lang="bn"
      suppressHydrationWarning
      className={`${fraunces.variable} ${plusJakarta.variable} ${jetbrainsMono.variable} ${notoSansBengali.variable} ${notoSerifBengali.variable}`}
    >
      <body suppressHydrationWarning className="min-h-screen bg-background text-foreground font-sans">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
