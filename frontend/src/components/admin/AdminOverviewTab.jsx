'use client';

import { useGetAnalyticsQuery } from '../../services/apiSlice.js';
import { formatNumber } from '../../utils/formatters.js';
import { useLanguage } from '../../i18n/translations.js';
import { Skeleton } from '@/components/ui/skeleton';

export default function AdminOverviewTab({ onNavigateTab }) {
  const { lang, l } = useLanguage();
  const { data, isLoading } = useGetAnalyticsQuery();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-24 rounded-lg" />
          ))}
        </div>
        <Skeleton className="h-72 rounded-lg" />
      </div>
    );
  }

  const s = data?.summary || {};
  const byType = data?.postsByType || {};
  const topPosts = data?.topPosts || [];
  const integrations = data?.integrations || {};

  const metrics = [
    {
      label: lang === 'bn' ? 'মোট ভিউ' : 'Total Views',
      value: formatNumber(s.totalViews, lang),
      sub: `${formatNumber(s.totalLikes, lang)} ${lang === 'bn' ? 'পছন্দ' : 'total likes'}`,
    },
    {
      label: lang === 'bn' ? 'মোট প্রকাশনা' : 'Publications',
      value: formatNumber(s.totalPosts, lang),
      sub: `${formatNumber(s.publishedPosts || 0, lang)} ${lang === 'bn' ? 'প্রকাশিত' : 'published'} · ${formatNumber(s.draftPosts || 0, lang)} ${lang === 'bn' ? 'খসড়া' : 'drafts'}`,
    },
    {
      label: lang === 'bn' ? 'মিডিয়া ফাইল' : 'Media Assets',
      value: formatNumber(s.totalMedia, lang),
      sub: `${formatNumber(s.totalComments || 0, lang)} ${lang === 'bn' ? 'মন্তব্য' : 'comments'} · ${formatNumber(s.unreadInquiries || 0, lang)} ${lang === 'bn' ? 'বার্তা' : 'inquiries'}`,
    },
    {
      label: lang === 'bn' ? 'গ্রাহক ও পাঠক' : 'Subscribers & Users',
      value: formatNumber(s.activeSubscribers, lang),
      sub: `${formatNumber(s.totalUsers || 0, lang)} ${lang === 'bn' ? 'নিবন্ধিত অ্যাকাউন্ট' : 'registered accounts'}`,
    },
  ];

  const totalTyped = Math.max(1, (byType.article || 0) + (byType.photo || 0) + (byType.gallery || 0) + (byType.video || 0));

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {metrics.map((m) => (
          <div key={m.label} className="rounded-lg border border-border bg-card p-5 space-y-1.5">
            <p className="text-xs font-medium text-muted-foreground">{m.label}</p>
            <p className="font-mono text-2xl font-semibold tabular-nums text-foreground">{m.value}</p>
            <p className="text-xs text-muted-foreground tabular-nums">{m.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 rounded-lg border border-border bg-card overflow-hidden">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <h2 className="text-sm font-semibold text-foreground">
              {lang === 'bn' ? 'শীর্ষ জনপ্রিয় কনটেন্ট' : 'Top Performing Content'}
            </h2>
            <button
              type="button"
              onClick={() => onNavigateTab('posts')}
              className="text-xs font-medium text-primary hover:underline cursor-pointer"
            >
              {lang === 'bn' ? 'সব পোস্ট পরিচালনা করুন' : 'Manage all posts'}
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-secondary/40 text-left text-xs text-muted-foreground">
                  <th className="px-5 py-3 font-medium">Title</th>
                  <th className="px-4 py-3 font-medium">Format</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium text-right">Views</th>
                  <th className="px-5 py-3 font-medium text-right">Likes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {topPosts.map((p) => (
                  <tr key={p._id} className="hover:bg-secondary/30 transition-colors">
                    <td className="px-5 py-3 font-medium text-foreground max-w-[260px] truncate">{l(p, 'title')}</td>
                    <td className="px-4 py-3 text-xs capitalize text-muted-foreground">{p.type}</td>
                    <td className="px-4 py-3 text-xs capitalize text-muted-foreground">{p.status}</td>
                    <td className="px-4 py-3 text-right font-mono text-xs tabular-nums">{formatNumber(p.views, lang)}</td>
                    <td className="px-5 py-3 text-right font-mono text-xs tabular-nums">{formatNumber(p.likesCount, lang)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-lg border border-border bg-card p-5 space-y-4">
            <h2 className="text-sm font-semibold text-foreground">
              {lang === 'bn' ? 'কনটেন্টের ধরন' : 'Catalog Breakdown'}
            </h2>
            <div className="space-y-3">
              {[
                { label: 'Articles & Essays', count: byType.article || 0 },
                { label: 'Photo Posts', count: byType.photo || 0 },
                { label: 'Image Galleries', count: byType.gallery || 0 },
                { label: 'Documentary Videos', count: byType.video || 0 },
              ].map((row) => (
                <div key={row.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">{row.label}</span>
                    <span className="font-mono tabular-nums font-medium text-foreground">{formatNumber(row.count, lang)}</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-secondary overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full"
                      style={{ width: `${Math.round((row.count / totalTyped) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-border bg-card p-5 space-y-2.5 text-xs">
            <h2 className="text-sm font-semibold text-foreground">Storage Backends</h2>
            <div className="flex items-center justify-between py-1">
              <span className="text-muted-foreground">Database Engine</span>
              <span className="font-mono text-foreground">
                {integrations.databaseMode === 'mongodb' ? 'MongoDB Atlas' : 'Local Persistent Store'}
              </span>
            </div>
            <div className="flex items-center justify-between py-1">
              <span className="text-muted-foreground">Media Upload Target</span>
              <span className="font-mono text-foreground">
                {integrations.mediaProvider === 'cloudinary' ? 'Cloudinary CDN' : 'Local /uploads'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
