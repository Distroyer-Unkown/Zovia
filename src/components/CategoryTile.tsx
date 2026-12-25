"use client";

import type { ComponentType, SVGProps } from "react";
import type { Category } from "@/types";
import { cn } from "@/lib/cn";
import { usePrefersReducedMotion } from "@/lib/motion";
import { motion } from "framer-motion";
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

/** Catalogue tile: teal glyph left, name and item count right. */
export function CategoryTile({
  category,
  index = 0,
  onOpen,
  className,
}: CategoryTileProps) {
  const Icon = ICONS[category.icon];
  const reduced = usePrefersReducedMotion();
  const delay = reduced ? 0 : index * 0.05;

  return (
    <motion.div
      initial={reduced ? { opacity: 0 } : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.22, ease: [0.2, 0, 0, 1], delay }}
      className={cn("h-full", className)}
    >
      <button
        type="button"
        onClick={() => onOpen?.(category)}
        aria-label={`Browse ${category.name}, ${category.items} items`}
        className="group flex h-full items-center gap-2 rounded-card border border-outline-variant/70 bg-surface px-4 py-2 text-left transition-colors duration-200 ease-[var(--ease-surface)] hover:border-primary"
      >
        <Icon className="h-6 w-6 shrink-0 text-primary" />
        <span className="flex min-w-0 flex-col">
          <span className="truncate text-sm font-semibold text-ink">
            {category.name}
          </span>
          <span className="font-mono text-xs text-variant">
            {category.items} items
          </span>
        </span>
      </button>
    </motion.div>
  );
}
