'use client';

import { motion, useReducedMotion, useScroll, useSpring } from 'motion/react';

export default function ReadingProgressBar({ targetRef }) {
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll(
    targetRef
      ? {
          target: targetRef,
          offset: ['start 64px', 'end end'],
        }
      : undefined
  );

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 280,
    damping: 32,
    restDelta: 0.001,
  });

  const scaleX = shouldReduceMotion ? scrollYProgress : smoothProgress;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2.5px] bg-transparent"
    >
      <motion.div
        style={{ scaleX, transformOrigin: '0% 50%' }}
        className="h-full w-full bg-gradient-to-r from-primary/85 via-primary to-blue-400 shadow-[0_0_8px_rgba(37,99,235,0.4)] dark:from-blue-500 dark:via-primary dark:to-sky-400"
      />
    </div>
  );
}
