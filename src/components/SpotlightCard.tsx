"use client";
import Image from "next/image";
import { motion } from "framer-motion";
import type { Spotlight as SpotlightItem } from "@/types";
import { cn } from "@/lib/cn";
import { EASE_SURFACE, DUR, usePrefersReducedMotion } from "@/lib/motion";
import { Price } from "./Price";
import { Spotlight } from "./motion/Spotlight";
import { useToast } from "./Toast";
import { ArrowRight } from "./icons";

const BLUR =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0CwAAAAASUVORK5CYII=";

interface SpotlightCardProps {
  item: SpotlightItem;
  index?: number;
  onInspect?: (item: SpotlightItem) => void;
  className?: string;
  /** "lead" renders the full-bleed maker plate; default is the horizontal card. */
  variant?: "lead" | "card";
}

/**
 * Maker spotlight in two variants: a full-bleed "lead" plate with a dark
 * gradient over the image, and a horizontal "card" (image left, content right)
 * used for the stacked side column.
 */
export function SpotlightCard({
  item,
  index = 0,
  onInspect,
  className,
  variant = "card",
}: SpotlightCardProps) {
  const { toast } = useToast();
  const reduced = usePrefersReducedMotion();
  const delay = reduced ? 0 : index * 0.08;
  const go = () => onInspect?.(item) ?? toast(`Inspecting ${item.title}`);
  const label = `${item.location} · ${item.category}`.toUpperCase();

  if (variant === "lead") {
    return (
      <motion.article
        initial={reduced ? { opacity: 0 } : { opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ duration: DUR.surface, ease: EASE_SURFACE, delay }}
        className={cn(
          "group relative flex min-h-[24rem] flex-col justify-end overflow-hidden rounded-card border border-outline-variant/60 bg-ink shadow-base",
          className,
        )}
      >
        <Image
          src={item.image}
          alt={item.imageAlt}
          fill
          sizes="(min-width: 1024px) 58vw, 100vw"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-[var(--ease-surface)] group-hover:scale-105"
          placeholder="blur"
          blurDataURL={BLUR}
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-ink/95 via-ink/80 to-ink/20"
          aria-hidden
        />
        <Spotlight
          size={280}
          className="z-[5] from-white/15 via-white/5 to-transparent"
        />
        <div className="relative z-10 flex flex-col gap-3 p-6 sm:p-8">
          <span className="font-mono text-xs tracking-[0.2em] text-mist/90">
            {label}
          </span>
          <h3 className="font-display text-[2rem] leading-tight text-surface sm:text-3xl">
            {item.title}
          </h3>
          <p className="max-w-lg text-sm leading-relaxed text-surface/90">
            {item.description}
          </p>
          <div className="flex items-center justify-between border-t border-surface/20 pt-3">
            <Price inr={item.priceInr} className="text-lg text-surface" />
            <button
              type="button"
              onClick={go}
              aria-label={`Inspect ${item.title}`}
              className="inline-flex items-center gap-1.5 rounded-input bg-surface px-3.5 py-2 text-xs font-semibold text-ink transition-colors duration-150 hover:bg-primary-tint active:scale-[0.98]"
            >
              Inspect piece
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </motion.article>
    );
  }

  return (
    <motion.article
      initial={reduced ? { opacity: 0 } : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: DUR.surface, ease: EASE_SURFACE, delay }}
      className={cn(
        "group relative grid h-full grid-cols-1 overflow-hidden rounded-card border border-outline-variant/60 bg-surface shadow-base transition-colors duration-200 hover:border-primary sm:grid-cols-12",
        className,
      )}
    >
      <Spotlight size={200} />
      <button
        type="button"
        onClick={go}
        aria-label={`Inspect ${item.title}`}
        className="relative min-h-40 sm:col-span-5"
      >
        <Image
          src={item.image}
          alt={item.imageAlt}
          fill
          sizes="(min-width: 640px) 41vw, 100vw"
          className="h-full w-full object-cover"
          placeholder="blur"
          blurDataURL={BLUR}
        />
      </button>
      <div className="flex flex-col justify-between gap-3 p-4 sm:col-span-7 sm:p-5">
        <div className="flex flex-col gap-1">
          <span className="font-mono text-xs tracking-[0.2em] text-primary">
            {label}
          </span>
          <h3 className="font-display text-xl leading-snug text-ink">
            {item.title}
          </h3>
          <p className="text-sm leading-relaxed text-variant">
            {item.description}
          </p>
        </div>
        <div className="flex items-center justify-between border-t border-outline-variant/60 pt-2.5">
          <Price inr={item.priceInr} className="text-base" />
          <button
            type="button"
            onClick={go}
            aria-label={`Inspect ${item.title}`}
            className="inline-flex items-center gap-1 text-sm font-medium text-primary transition-all duration-200 hover:gap-2"
          >
            Inspect piece
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </motion.article>
  );
}
