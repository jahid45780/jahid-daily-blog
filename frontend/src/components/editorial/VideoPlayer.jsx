'use client';

import { useState, useRef } from 'react';
import { Play, Film } from 'lucide-react';

export default function VideoPlayer({ src, poster, title = 'Documentary Reel' }) {
  const videoRef = useRef(null);
  const [hasStarted, setHasStarted] = useState(false);

  const handlePlay = () => {
    setHasStarted(true);
    videoRef.current?.play?.().catch(() => {});
  };

  if (!src) {
    return (
      <div className="flex aspect-video w-full flex-col items-center justify-center rounded-xl border border-border bg-secondary text-muted-foreground">
        <Film className="h-8 w-8 mb-2 opacity-50" />
        <span className="text-sm">Video stream unavailable</span>
      </div>
    );
  }

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-border bg-black">
      <video
        ref={videoRef}
        src={src}
        poster={poster || undefined}
        controls
        playsInline
        preload="metadata"
        onPlay={() => setHasStarted(true)}
        aria-label={title}
        className="h-full w-full object-contain"
      />
      {!hasStarted ? (
        <button
          type="button"
          onClick={handlePlay}
          aria-label={`Play ${title}`}
          className="absolute inset-0 flex flex-col items-center justify-center bg-black/35 text-white transition-colors hover:bg-black/45 cursor-pointer"
        >
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform hover:scale-105">
            <Play className="h-7 w-7 fill-current ml-0.5" />
          </span>
          <span className="mt-3 text-xs font-medium tracking-wider uppercase text-white/90">
            Play Film
          </span>
        </button>
      ) : null}
    </div>
  );
}
