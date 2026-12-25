"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/cn";

interface AnnouncementBarProps {
  children: ReactNode;
  /** Tone controls the background. */
  tone?: "primary" | "ink";
  className?: string;
}

/** Thin announcement strip that slides in from the top on mount. */
export function AnnouncementBar({
  children,
  tone = "ink",
  className,
}: AnnouncementBarProps) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      initial={reduced ? { opacity: 0 } : { y: -40, opacity: 0 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
      className={cn(
        "flex items-center justify-center gap-2 px-4 py-2 text-center text-[11px] font-medium uppercase tracking-[0.22em] text-surface",
        tone === "primary" ? "bg-primary" : "bg-ink",
        className,
      )}
      role="status"
    >
      <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-seafoam" />
      <span>{children}</span>
      <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-seafoam" />
    </motion.div>
  );
}
