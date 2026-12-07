'use client';

import { useState } from 'react';
import { ImageIcon } from 'lucide-react';

export default function MediaFallback({
  src,
  alt = '',
  className = '',
  fallbackTitle = '',
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt || fallbackTitle || 'Editorial plate'}
        className={`flex flex-col items-center justify-center bg-secondary text-muted-foreground p-6 text-center ${className}`}
      >
        <ImageIcon className="h-7 w-7 opacity-40 mb-2" />
        {fallbackTitle ? (
          <span className="font-editorial text-sm font-medium text-foreground/70 line-clamp-2 max-w-[22ch]">
            {fallbackTitle}
          </span>
        ) : null}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
