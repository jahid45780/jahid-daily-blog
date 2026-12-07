'use client';

import { useEffect } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import MediaFallback from './MediaFallback.jsx';
import { useLanguage } from '../../i18n/translations.js';
import { formatNumber } from '../../utils/formatters.js';

export default function LightboxModal({ items = [], activeIndex, onClose, onNavigate }) {
  const { lang, l } = useLanguage();
  const isOpen = activeIndex !== null && activeIndex >= 0 && items[activeIndex];

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && activeIndex < items.length - 1) onNavigate(activeIndex + 1);
      if (e.key === 'ArrowLeft' && activeIndex > 0) onNavigate(activeIndex - 1);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, activeIndex, items.length, onClose, onNavigate]);

  if (!isOpen) return null;
  const item = items[activeIndex];
  const itemTitle = l(item, 'title') || l(item, 'caption') || (lang === 'bn' ? 'সংগ্রহের ছবি' : 'Archival Plate');
  const itemCaption = l(item, 'caption');
  const itemAlt = l(item, 'altText') || l(item, 'alt') || itemTitle;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={itemTitle}
      className="fixed inset-0 z-50 flex flex-col bg-black/95 text-white"
    >
      <div className="flex items-center justify-between px-4 py-4 sm:px-8 border-b border-white/10">
        <div className="min-w-0">
          <p className="font-editorial text-base sm:text-lg font-medium truncate">
            {itemTitle}
          </p>
          <p className="text-xs text-white/60 tabular-nums">
            {formatNumber(activeIndex + 1, lang)} / {formatNumber(items.length, lang)}
            {item.category ? ` · ${l(item.category, 'name')}` : ''}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close lightbox"
          className="flex h-10 w-10 items-center justify-center rounded-md border border-white/20 text-white hover:bg-white/10 transition-colors cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="relative flex flex-1 items-center justify-center p-4 sm:p-10 overflow-hidden">
        {activeIndex > 0 ? (
          <button
            type="button"
            onClick={() => onNavigate(activeIndex - 1)}
            aria-label="Previous photo"
            className="absolute left-3 sm:left-6 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-black/60 border border-white/20 text-white hover:bg-white/15 transition-colors cursor-pointer"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        ) : null}

        <div className="max-h-full max-w-5xl flex flex-col items-center">
          <MediaFallback
            src={item.url}
            alt={itemAlt}
            fallbackTitle={itemTitle}
            className="max-h-[72vh] w-auto max-w-full rounded-md object-contain"
          />
          {itemCaption ? (
            <p className="mt-4 max-w-2xl text-center text-sm text-white/80 font-serif italic">
              {itemCaption}
            </p>
          ) : null}
        </div>

        {activeIndex < items.length - 1 ? (
          <button
            type="button"
            onClick={() => onNavigate(activeIndex + 1)}
            aria-label="Next photo"
            className="absolute right-3 sm:right-6 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-black/60 border border-white/20 text-white hover:bg-white/15 transition-colors cursor-pointer"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        ) : null}
      </div>
    </div>
  );
}
