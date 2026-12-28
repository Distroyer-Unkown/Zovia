"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useTransform,
} from "framer-motion";
import { cn } from "@/lib/cn";

export type SpotlightProps = {
  className?: string;
  size?: number;
};

/**
 * GPU-composited Spotlight: uses transform (x/y) instead of left/top layout properties
 * so hovering SpotlightCard never triggers browser layout or paint recalculations.
 */
export function Spotlight({ className, size = 220 }: SpotlightProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [parentElement, setParentElement] = useState<HTMLElement | null>(null);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const x = useTransform(mouseX, (v) => v - size / 2);
  const y = useTransform(mouseY, (v) => v - size / 2);

  useEffect(() => {
    if (containerRef.current?.parentElement) {
      setParentElement(containerRef.current.parentElement);
    }
  }, []);

  const handleMouseMove = useCallback(
    (event: MouseEvent) => {
      if (!parentElement) return;
      const { left, top } = parentElement.getBoundingClientRect();
      mouseX.set(event.clientX - left);
      mouseY.set(event.clientY - top);
    },
    [mouseX, mouseY, parentElement],
  );

  useEffect(() => {
    if (!parentElement) return;
    const ac = new AbortController();
    parentElement.addEventListener("mousemove", handleMouseMove, {
      signal: ac.signal,
      passive: true,
    });
    parentElement.addEventListener("mouseenter", () => setIsHovered(true), {
      signal: ac.signal,
    });
    parentElement.addEventListener("mouseleave", () => setIsHovered(false), {
      signal: ac.signal,
    });
    return () => ac.abort();
  }, [parentElement, handleMouseMove]);

  return (
    <motion.div
      ref={containerRef}
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute left-0 top-0 z-0 hidden rounded-full bg-[radial-gradient(circle_at_center,var(--tw-gradient-stops),transparent_72%)] transition-opacity duration-200 will-change-transform md:block",
        "from-primary/14 via-primary/5 to-transparent",
        isHovered ? "opacity-100" : "opacity-0",
        className,
      )}
      style={{
        width: size,
        height: size,
        x,
        y,
      }}
    />
  );
}
