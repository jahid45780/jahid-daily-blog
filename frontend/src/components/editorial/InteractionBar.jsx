'use client';

import { useState, useSyncExternalStore } from 'react';
import { Heart, Bookmark, Share2, Check } from 'lucide-react';
import { toast } from 'sonner';
import {
  useGetLikeStatusQuery,
  useToggleLikeMutation,
  useGetBookmarksQuery,
  useToggleBookmarkMutation,
} from '../../services/apiSlice.js';
import { getVisitorKey, formatNumber } from '../../utils/formatters.js';
import { useLanguage } from '../../i18n/translations.js';

const emptySubscribe = () => () => {};

function getShareHref() {
  if (typeof window === 'undefined') return '';
  return window.location.href;
}

export default function InteractionBar({ post }) {
  const { lang, t, l } = useLanguage();
  const visitorKey = useSyncExternalStore(emptySubscribe, getVisitorKey, () => '');
  const shareUrl = useSyncExternalStore(emptySubscribe, getShareHref, () => '');
  const [copied, setCopied] = useState(false);

  const { data: likeData } = useGetLikeStatusQuery(
    { postId: post._id, visitorKey },
    { skip: !post?._id || !visitorKey }
  );
  const { data: bookmarks } = useGetBookmarksQuery(visitorKey, { skip: !visitorKey });
  const [toggleLike, { isLoading: liking }] = useToggleLikeMutation();
  const [toggleBookmark, { isLoading: bookmarking }] = useToggleBookmarkMutation();

  const isLiked = Boolean(likeData?.liked);
  const likesCount = likeData?.likesCount ?? post.likesCount ?? 0;
  const isBookmarked = Array.isArray(bookmarks)
    ? bookmarks.some((b) => String(b.post?._id || b.post) === String(post._id))
    : false;

  const localizedTitle = l(post, 'title') || 'Jahid Daily Blog';
  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedTitle = encodeURIComponent(localizedTitle);

  const socialShareLinks = shareUrl
    ? [
        {
          label: t('shareOnFacebook'),
          short: 'FB',
          href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
        },
        {
          label: t('shareOnTwitter'),
          short: 'X',
          href: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`,
        },
        {
          label: t('shareOnLinkedIn'),
          short: 'IN',
          href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
        },
        {
          label: t('shareOnWhatsApp'),
          short: 'WA',
          href: `https://wa.me/?text=${encodedTitle}%20${encodedUrl}`,
        },
      ]
    : [];

  const handleLike = async () => {
    try {
      await toggleLike({ postId: post._id, visitorKey }).unwrap();
    } catch {
      toast.error(lang === 'bn' ? 'পছন্দ আপডেট করা যায়নি।' : 'Could not update appreciation.');
    }
  };

  const handleBookmark = async () => {
    try {
      const res = await toggleBookmark({ postId: post._id, visitorKey }).unwrap();
      toast.success(
        res.bookmarked
          ? lang === 'bn'
            ? 'আপনার সংরক্ষিত তালিকায় যুক্ত হয়েছে।'
            : 'Saved to your reading list.'
          : lang === 'bn'
          ? 'সংরক্ষিত তালিকা থেকে সরানো হয়েছে।'
          : 'Removed from reading list.'
      );
    } catch {
      toast.error(lang === 'bn' ? 'বুকমার্ক আপডেট করা যায়নি।' : 'Could not update bookmark.');
    }
  };

  const handleCopyShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      toast.success(t('linkCopied'));
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error(lang === 'bn' ? 'লিংক কপি করা যায়নি।' : 'Failed to copy link.');
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-y border-border py-4">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={handleLike}
          disabled={liking}
          className={`inline-flex items-center gap-2 rounded-md border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
            isLiked
              ? 'border-primary bg-accent text-accent-foreground'
              : 'border-border bg-background text-foreground hover:bg-secondary'
          }`}
        >
          <Heart className={`h-4 w-4 ${isLiked ? 'fill-current text-primary' : ''}`} />
          <span className="tabular-nums">{formatNumber(likesCount, lang)}</span>
          <span>{isLiked ? t('likedLabel') : t('likeLabel')}</span>
        </button>

        <button
          type="button"
          onClick={handleBookmark}
          disabled={bookmarking}
          className={`inline-flex items-center gap-2 rounded-md border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
            isBookmarked
              ? 'border-primary bg-accent text-accent-foreground'
              : 'border-border bg-background text-foreground hover:bg-secondary'
          }`}
        >
          <Bookmark className={`h-4 w-4 ${isBookmarked ? 'fill-current text-primary' : ''}`} />
          <span>{isBookmarked ? t('bookmarkedLabel') : t('bookmarkLabel')}</span>
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {socialShareLinks.map((net) => (
          <a
            key={net.short}
            href={net.href}
            target="_blank"
            rel="noopener noreferrer"
            title={`${t('shareArticle')}: ${net.label}`}
            aria-label={`${t('shareArticle')}: ${net.label}`}
            className="inline-flex items-center rounded-md border border-border bg-background px-2.5 py-2 text-[11px] font-semibold tracking-wide text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
          >
            {net.short}
          </a>
        ))}

        <button
          type="button"
          onClick={handleCopyShare}
          className="inline-flex items-center gap-2 rounded-md border border-border bg-background px-3.5 py-2 text-xs font-medium text-foreground hover:bg-secondary transition-colors cursor-pointer"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-primary" /> : <Share2 className="h-3.5 w-3.5" />}
          <span>{copied ? t('linkCopied') : t('copyLink')}</span>
        </button>
      </div>
    </div>
  );
}
