"use client";

import type { ComponentType, MouseEvent, SVGProps } from "react";
import type { Category } from "@/types";
import { cn } from "@/lib/cn";
import { usePrefersReducedMotion } from "@/lib/motion";
import { motion, useMotionTemplate, useMotionValue } from "framer-motion";
import { Audio, Decor, Kitchen, Travel, Wearable, Workspace } from "./icons";

const ICONS: Record<Category["icon"], ComponentType<SVGProps<SVGSVGElement>>> = {
  audio: Audio,
  wearable: Wearable,
  kitchen: Kitchen,
  decor: Decor,
  travel: Travel,
  workspace: Workspace,
};

interface CategoryTileProps {
  category: Category;
  index?: number;
  onOpen?: (category: Category) => void;
  className?: string;
}

/** Catalogue tile: full-width card with cursor-tracking teal spotlight, icon pill, and live item count. */
export function CategoryTile({
  category,
  index = 0,
  onOpen,
  className,
}: CategoryTileProps) {
  const Icon = ICONS[category.icon];
  const reduced = usePrefersReducedMotion();
  const delay = reduced ? 0 : index * 0.04;

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);
  const spotlight = useMotionTemplate`radial-gradient(120px circle at ${mouseX}px ${mouseY}px, rgba(0, 122, 142, 0.12), transparent 80%)`;

  function handleMouseMove(e: MouseEvent<HTMLButtonElement>) {
    if (reduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  }

  return (
    <motion.div
      initial={reduced ? { opacity: 0 } : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      whileHover={reduced ? undefined : { y: -2 }}
      whileTap={reduced ? undefined : { scale: 0.985 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.22, ease: [0.2, 0, 0, 1], delay }}
      className={cn("h-full", className)}
    >
      <button
        type="button"
        onMouseMove={handleMouseMove}
        onClick={() => onOpen?.(category)}
        aria-label={`Browse ${category.name}, ${category.items} ${category.items === 1 ? "item" : "items"}`}
        className="group relative flex h-full w-full items-center gap-3 overflow-hidden rounded-card border border-outline-variant/70 bg-surface px-3.5 py-2.5 text-left shadow-base transition-colors duration-200 ease-[var(--ease-surface)] hover:border-primary"
      >
        {!reduced && (
          <motion.span
            aria-hidden="true"
            style={{ background: spotlight }}
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
          />
        )}
        <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-input bg-primary-tint/70 text-primary transition-transform duration-200 group-hover:scale-105">
          <Icon className="h-5 w-5" />
        </span>
        <span className="relative flex min-w-0 flex-col">
          <span className="truncate text-sm font-semibold text-ink">
            {category.name}
          </span>
          <span className="font-mono text-xs tabular-nums text-variant">
            {category.items} {category.items === 1 ? "item" : "items"}
          </span>
        </span>
      </button>
    </motion.div>
  );
}
