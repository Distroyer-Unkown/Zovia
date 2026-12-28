"use client";

import React, { useRef } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  type SpringOptions,
} from "framer-motion";
import { cn } from "@/lib/cn";
import { usePrefersReducedMotion } from "@/lib/motion";

const SPRING_CONFIG: SpringOptions = { stiffness: 280, damping: 22, mass: 0.25 };

export type MagneticProps = {
  children: React.ReactNode;
  intensity?: number;
  springOptions?: SpringOptions;
  className?: string;
};

/**
 * Lightweight GPU-only Magnetic wrapper: tracks pointer only while hovering the element
 * itself (zero global document listeners or off-target getBoundingClientRect calls).
 */
export function Magnetic({
  children,
  intensity = 0.24,
  springOptions = SPRING_CONFIG,
  className,
}: MagneticProps) {
  const reduced = usePrefersReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, springOptions);
  const springY = useSpring(y, springOptions);

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    if (reduced || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    x.set(dx * intensity);
    y.set(dy * intensity);
  }

  function handleMouseLeave() {
    x.set(0);
    y.set(0);
  }

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={reduced ? undefined : { x: springX, y: springY }}
      className={cn("inline-flex will-change-transform", className)}
    >
      {children}
    </motion.div>
  );
}
