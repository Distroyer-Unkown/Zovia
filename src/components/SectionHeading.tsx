"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/cn";
import { fadeUp } from "@/lib/motion";

interface SectionHeadingProps {
  /** Large display title, e.g. "Trending across Zovia". */
  title: string;
  /** Trailing "browse" link label, e.g. "Browse catalog". */
  action?: string;
  /** Accessible name for the action link. */
  actionLabel?: string;
  onAction?: () => void;
  align?: "left" | "between";
  /** headline-md for major sections, headline-sm for compact strips. */
  size?: "md" | "sm";
  /** Hairline rule under the title, used by full-width storefront sections. */
  divider?: boolean;
  className?: string;
}

/**
 * Section header: display title and a right-aligned "browse" link.
 */
export function SectionHeading({
  title,
  action,
  actionLabel,
  onAction,
  align = "between",
  size = "md",
  divider = false,
  className,
}: SectionHeadingProps) {
  const variants = fadeUp();
  const Action = onAction ? (
    <button
      type="button"
      onClick={onAction}
      aria-label={actionLabel ?? action}
      className="group inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:gap-2.5 transition-all duration-200 ease-[var(--ease-surface)]"
    >
      <span>{action}</span>
      <span aria-hidden>→</span>
    </button>
  ) : null;

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-80px" }}
      variants={variants}
      className={cn(
        "flex flex-wrap items-baseline gap-x-4 gap-y-1",
        align === "between" ? "justify-between" : "justify-start",
        divider && "border-b border-outline-variant/60 pb-2",
        className,
      )}
    >
      <h2
        className={cn(
          "font-display leading-snug text-ink",
          size === "md" ? "text-[1.5rem]" : "text-xl",
        )}
      >
        {title}
      </h2>
      {Action}
    </motion.div>
  );
}
