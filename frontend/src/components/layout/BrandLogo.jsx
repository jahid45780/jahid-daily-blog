'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'motion/react';
import { DEFAULT_LOGO_URL } from '../../i18n/translations.js';

export default function BrandLogo({
  logoUrl,
  siteName = 'Jahid Daily Blog',
  size = 'md',
  interactive = true,
}) {
  const src =
    logoUrl && typeof logoUrl === 'string' && logoUrl.trim()
      ? logoUrl.trim()
      : DEFAULT_LOGO_URL;
  const heightClass = size === 'sm' ? 'h-8' : size === 'lg' ? 'h-11' : 'h-9';
  const shouldReduceMotion = useReducedMotion();
  const stageRef = useRef(null);
  const [isHovered, setIsHovered] = useState(false);

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rawGlareX = useMotionValue(50);
  const rawGlareY = useMotionValue(30);

  const springConfig = { stiffness: 260, damping: 22, mass: 0.65 };
  const rotateX = useSpring(rawRotateX, springConfig);
  const rotateY = useSpring(rawRotateY, springConfig);
  const glareX = useSpring(rawGlareX, { stiffness: 220, damping: 26 });
  const glareY = useSpring(rawGlareY, { stiffness: 220, damping: 26 });

  const glareBackground = useMotionTemplate`radial-gradient(circle at ${glareX}% ${glareY}%, rgba(255,255,255,0.42) 0%, rgba(255,255,255,0.12) 38%, transparent 72%)`;

  const canTilt = interactive && !shouldReduceMotion;

  const handleMouseMove = (e) => {
    if (!canTilt || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const clampedX = Math.max(0, Math.min(1, px));
    const clampedY = Math.max(0, Math.min(1, py));

    rawRotateY.set((clampedX - 0.5) * 24);
    rawRotateX.set((0.5 - clampedY) * 20);
    rawGlareX.set(clampedX * 100);
    rawGlareY.set(clampedY * 100);
  };

  const handleMouseEnter = () => {
    if (!canTilt) return;
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    rawRotateX.set(0);
    rawRotateY.set(0);
    rawGlareX.set(50);
    rawGlareY.set(30);
  };

  return (
    <span
      ref={stageRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="group/logo relative inline-flex items-center gap-2.5 sm:gap-3 shrink-0 select-none"
    >
      <span className="logo-3d-stage relative inline-flex shrink-0">
        {/* Soft ambient glow halo on hover */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute -inset-1.5 rounded-xl bg-primary/25 blur-md transition-opacity duration-300 ${
            isHovered ? 'opacity-90' : 'opacity-0'
          }`}
        />

        {/* Idle gentle 3D breathing wrapper */}
        <span className={canTilt ? 'logo-3d-idle relative inline-flex' : 'relative inline-flex'}>
          {/* Entrance + interactive mouse-follow 3D medallion */}
          <motion.span
            initial={
              shouldReduceMotion
                ? false
                : { opacity: 0, rotateX: 18, rotateY: -12, scale: 0.92 }
            }
            animate={{
              opacity: 1,
              rotateX: 0,
              rotateY: 0,
              scale: isHovered && canTilt ? 1.04 : 1,
            }}
            transition={{
              opacity: { duration: 0.35, ease: [0.16, 1, 0.3, 1] },
              scale: { type: 'spring', stiffness: 320, damping: 24 },
              default: { type: 'spring', stiffness: 220, damping: 22 },
            }}
            style={
              canTilt
                ? {
                    transformStyle: 'preserve-3d',
                    rotateX,
                    rotateY,
                  }
                : { transformStyle: 'preserve-3d' }
            }
            className="relative inline-flex shrink-0"
          >
            {/* Extruded 3D backing bevel for depth */}
            <span
              aria-hidden="true"
              style={{ transform: 'translateZ(-5px) translateY(2px)' }}
              className="pointer-events-none absolute inset-0 rounded-lg bg-gradient-to-br from-slate-400/55 via-slate-700/60 to-primary/45 dark:from-slate-300/20 dark:via-slate-800/80 dark:to-primary/40 shadow-[0_8px_18px_-6px_rgba(15,23,42,0.45)]"
            />

            {/* Crisp primary logo plate preserving exact aspect ratio & colors */}
            <span
              style={{ transform: 'translateZ(0px)' }}
              className={`relative inline-flex ${heightClass} w-auto shrink-0 overflow-hidden rounded-lg border border-white/50 dark:border-white/15 bg-card shadow-[0_4px_12px_-3px_rgba(15,23,42,0.22)] ring-1 ring-black/5 dark:ring-white/10`}
            >
              <Image
                src={src}
                alt={siteName}
                width={80}
                height={100}
                referrerPolicy="no-referrer"
                className={`${heightClass} w-auto object-contain block`}
              />

              {/* Subtle specular glass reflection across surface on hover */}
              {canTilt ? (
                <motion.span
                  aria-hidden="true"
                  style={{
                    background: glareBackground,
                    transform: 'translateZ(6px)',
                  }}
                  className={`pointer-events-none absolute inset-0 transition-opacity duration-200 ${
                    isHovered ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              ) : null}
            </span>
          </motion.span>
        </span>
      </span>

      {/* Brand Wordmark */}
      <motion.span
        initial={shouldReduceMotion ? false : { opacity: 0, x: -6 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="font-editorial text-lg sm:text-xl font-semibold tracking-tight text-foreground whitespace-nowrap transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/logo:translate-x-0.5"
      >
        {siteName}
      </motion.span>
    </span>
  );
}
