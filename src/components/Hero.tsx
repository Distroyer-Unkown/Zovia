"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";
import { HERO_SLIDES } from "@/lib/data";
import { cn } from "@/lib/cn";
import { EASE_SURFACE, DUR, usePrefersReducedMotion } from "@/lib/motion";
import { useQuickView } from "@/lib/quickview";
import { FloatingHeroLayers } from "./MotionGraphics";
import { Magnetic } from "./motion/Magnetic";
import { useToast } from "./Toast";
import {
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Offer,
  Shipping,
} from "./icons";

const ROTATE_MS = 5000;
const BLUR =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0CwAAAAASUVORK5CYII=";

const CODE_ICONS = { offer: Offer, shipping: Shipping } as const;

/**
 * Home hero: full-bleed dark banner with an auto-rotating two-slide slider.
 * Each slide is a photo with a dark gradient scrim, a mono coupon chip, a
 * display headline, body copy, and two CTAs. A control bar (dots + arrows)
 * sits below on a light surface.
 */
export function Hero() {
  const router = useRouter();
  const { toast } = useToast();
  const { openCouponModal } = useQuickView();
  const reduced = usePrefersReducedMotion();
  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const dirRef = useRef(1);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const parallaxX = useSpring(rawX, { stiffness: 120, damping: 20 });
  const parallaxY = useSpring(rawY, { stiffness: 120, damping: 20 });

  function handleMouseMove(e: MouseEvent<HTMLElement>) {
    if (reduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    rawX.set(nx * 18);
    rawY.set(ny * 14);
  }

  function handleMouseLeave() {
    setHovered(false);
    rawX.set(0);
    rawY.set(0);
  }

  const count = HERO_SLIDES.length;

  useEffect(() => {
    if (hovered || reduced) return;
    const id = setInterval(() => {
      dirRef.current = 1;
      setIndex((i) => (i + 1) % count);
    }, ROTATE_MS);
    return () => clearInterval(id);
  }, [hovered, reduced, count]);

  const go = (next: number, dir: number) => {
    dirRef.current = dir;
    setIndex(((next % count) + count) % count);
  };

  const slide = HERO_SLIDES[index];
  const CodeIcon = CODE_ICONS[slide.codeIcon];

  const copyCode = () => {
    navigator.clipboard?.writeText(slide.code).catch(() => {});
    toast(`Code ${slide.code} copied to clipboard`);
  };

  return (
    <section
      id="hero"
      aria-label="Featured editorial offers"
      onMouseEnter={() => setHovered(true)}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div className="relative flex min-h-[calc(100svh-4rem)] w-full flex-col justify-between overflow-hidden border-b border-outline-variant/60 bg-ink">
        {/* Full-bleed Slide stage */}
        <div className="relative flex-1 overflow-hidden min-h-[calc(100svh-7.25rem)]">
          <AnimatePresence initial={false} mode="wait">
            <motion.div
              key={slide.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{
                duration: reduced ? 0 : 0.5,
                ease: EASE_SURFACE,
              }}
              className="absolute inset-0"
            >
              <motion.div
                initial={reduced ? undefined : { scale: 1.05 }}
                animate={reduced ? undefined : { scale: 1 }}
                transition={{ duration: 6, ease: "easeOut" }}
                className="absolute inset-0"
              >
                <Image
                  src={slide.image}
                  alt={slide.imageAlt}
                  fill
                  sizes="100vw"
                  className="object-cover"
                  placeholder="blur"
                  blurDataURL={BLUR}
                />
              </motion.div>
              {/* Dark gradient scrim (consistent in both light and dark modes) */}
              <div
                aria-hidden
                className="absolute inset-0 bg-gradient-to-t from-[#080808]/95 via-[#080808]/75 to-[#080808]/55 lg:bg-gradient-to-r lg:from-[#080808]/90 lg:via-[#080808]/70 lg:to-[#080808]/25"
              />

              {/* Content */}
              <div className="relative z-10 mx-auto flex h-full w-full max-w-7xl items-center justify-between gap-6 px-4 py-12 sm:gap-8 sm:py-16 lg:px-6">
                <div className="flex flex-col justify-center gap-3.5 sm:gap-5">
                  <button
                    type="button"
                    onClick={copyCode}
                    className={cn(
                      "inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] tracking-[0.16em] transition-colors",
                      slide.codeTone === "primary"
                        ? "bg-primary text-surface hover:bg-primary-container"
                        : "bg-success-container text-success hover:opacity-90",
                    )}
                  >
                    <CodeIcon className="h-4 w-4" />
                    CODE: {slide.code}
                  </button>

                  <div className="flex max-w-xl flex-col gap-2.5 sm:gap-4">
                    <motion.h1
                      key={slide.id}
                      initial={
                        reduced
                          ? { opacity: 0 }
                          : { opacity: 0, x: 24 * dirRef.current }
                      }
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        duration: reduced ? DUR.state : DUR.surface,
                        ease: EASE_SURFACE,
                      }}
                      className="font-display text-[1.75rem] leading-[1.12] text-white sm:text-5xl sm:leading-[1.05] lg:text-[3.2rem]"
                    >
                      {slide.headlineLead}
                      <em className="italic underline decoration-mist underline-offset-4">
                        {slide.headlineEm}
                      </em>
                      {slide.headlineTail}
                    </motion.h1>
                    <motion.p
                      key={`${slide.id}-copy`}
                      initial={reduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: reduced ? DUR.state : 0.28,
                        ease: EASE_SURFACE,
                      }}
                      className="max-w-prose text-sm leading-relaxed text-white/90 sm:text-base"
                    >
                      {slide.copy}
                    </motion.p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 pt-1 sm:gap-3 sm:pt-2">
                    <Magnetic intensity={0.24}>
                      <button
                        type="button"
                        onClick={() =>
                          router.push(
                            slide.id === "plate-02"
                              ? "/products?category=Home+%26+Living"
                              : "/products",
                          )
                        }
                        className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-2.5 text-xs font-semibold text-surface shadow-base transition-all hover:-translate-y-0.5 hover:bg-primary-container active:translate-y-0 sm:text-sm"
                      >
                        <span>{slide.cta}</span>
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </Magnetic>
                    <button
                      type="button"
                      onClick={openCouponModal}
                      className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-4 py-2.5 text-xs font-medium text-[#2c3e50] transition-colors hover:bg-white sm:text-sm"
                    >
                      <Offer className="h-4 w-4 text-[#007a8e]" />
                      View coupons (2)
                    </button>
                  </div>
                </div>

                <FloatingHeroLayers parallaxX={parallaxX} parallaxY={parallaxY} />
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Control bar + Scroll cue */}
        <div className="relative z-10 border-t border-outline-variant/60 bg-surface">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2.5 lg:px-6">
            <div
              role="tablist"
              aria-label="Featured offers"
              className="flex items-center gap-2"
            >
              {HERO_SLIDES.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={i === index}
                  aria-label={`Show ${s.code} slide`}
                  onClick={() => go(i, i > index ? 1 : -1)}
                  className="group flex h-5 items-center"
                >
                  <span
                    className={cn(
                      "block h-2 rounded-full transition-all duration-[var(--dur-surface)] ease-[var(--ease-surface)]",
                      i === index
                        ? "w-6 bg-primary"
                        : "w-2 bg-outline-variant group-hover:bg-variant",
                    )}
                  />
                </button>
              ))}
            </div>

            <a
              href="#storefront-content"
              className="hidden items-center gap-1.5 font-mono text-xs text-variant transition-colors hover:text-primary sm:inline-flex"
            >
              <span>Scroll to explore</span>
              <span aria-hidden="true">↓</span>
            </a>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => go(index - 1, -1)}
                aria-label="Previous promotion"
                className="flex h-7 w-7 items-center justify-center rounded-full border border-outline-variant/70 bg-surface text-ink transition-colors hover:border-primary hover:text-primary"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => go(index + 1, 1)}
                aria-label="Next promotion"
                className="flex h-7 w-7 items-center justify-center rounded-full border border-outline-variant/70 bg-surface text-ink transition-colors hover:border-primary hover:text-primary"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
