"use client";

import type { RefObject } from "react";
import {
  motion,
  useScroll,
  useSpring,
  type SpringOptions,
} from "framer-motion";
import { cn } from "@/lib/cn";

export type ScrollProgressProps = {
  className?: string;
  springOptions?: SpringOptions;
  containerRef?: RefObject<HTMLDivElement | null>;
};

const DEFAULT_SPRING_OPTIONS: SpringOptions = {
  stiffness: 240,
  damping: 36,
  restDelta: 0.001,
};

/**
 * Adapted from ibelick/motion-primitives `scroll-progress` for framer-motion.
 */
export function ScrollProgress({
  className,
  springOptions,
  containerRef,
}: ScrollProgressProps) {
  const { scrollYProgress } = useScroll({
    container: containerRef,
    layoutEffect: Boolean(containerRef?.current),
  });

  const scaleX = useSpring(scrollYProgress, {
    ...DEFAULT_SPRING_OPTIONS,
    ...(springOptions ?? {}),
  });

  return (
    <motion.div
      aria-hidden="true"
      className={cn(
        "pointer-events-none inset-x-0 top-0 h-[2px] origin-left bg-primary will-change-transform",
        className,
      )}
      style={{ scaleX }}
    />
  );
}
