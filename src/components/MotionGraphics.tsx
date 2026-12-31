"use client";

import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { usePrefersReducedMotion } from "@/lib/motion";
import { Check, Globe, Shield, Shipping } from "./icons";

/**
 * Thin top-of-viewport scroll progress bar with spring physics.
 */
export function ScrollProgressBar() {
  const reduced = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  });

  if (reduced) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: "0% 50%" }}
      className="fixed inset-x-0 top-0 z-50 h-[2.5px] bg-gradient-to-r from-primary via-mist to-primary"
    />
  );
}

const MARQUEE_ITEMS = [
  { label: "Bengaluru · London · Austin · Jaipur · Mumbai", icon: Globe },
  { label: "Live INR · USD · GBP Settlement", icon: Check },
  { label: "Razorpay Escrow Buyer Protection", icon: Shield },
  { label: "14-Day Insured Doorstep Returns", icon: Shipping },
] as const;

/**
 * Continuous editorial ticker strip inspired by studio showcase layouts.
 * Pauses on hover and renders statically when reduced motion is preferred.
 */
export function StudioMarquee() {
  const reduced = usePrefersReducedMotion();

  if (reduced) {
    return (
      <div className="flex flex-wrap items-center justify-center gap-6 rounded-card border border-outline-variant/60 bg-surface px-4 py-3 text-xs text-variant shadow-base">
        {MARQUEE_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <span key={item.label} className="inline-flex items-center gap-2">
              <Icon className="h-3.5 w-3.5 text-primary" />
              <span className="font-mono tracking-wide">{item.label}</span>
            </span>
          );
        })}
      </div>
    );
  }

  return (
    <div
      aria-label="Zovia global marketplace highlights"
      className="group relative overflow-hidden rounded-card border border-outline-variant/60 bg-surface py-2.5 shadow-base"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r from-surface to-transparent"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l from-surface to-transparent"
      />
      <motion.div
        className="flex w-max items-center gap-8 px-4 group-hover:[animation-play-state:paused]"
        animate={{ x: ["0%", "-50%"] }}
        transition={{
          duration: 28,
          ease: "linear",
          repeat: Infinity,
        }}
      >
        {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => {
          const Icon = item.icon;
          return (
            <span
              key={`${item.label}-${idx}`}
              className="inline-flex shrink-0 items-center gap-2 text-xs text-variant"
            >
              <Icon className="h-3.5 w-3.5 text-primary" />
              <span className="font-mono tracking-[0.06em]">{item.label}</span>
              <span className="ml-4 text-outline-variant" aria-hidden>
                ◆
              </span>
            </span>
          );
        })}
      </motion.div>
    </div>
  );
}

/**
 * Floating layered glassmorphic cards on the right side of the Hero stage,
 * echoing multi-layer studio depth with interactive cursor parallax.
 */
export function FloatingHeroLayers({
  parallaxX,
  parallaxY,
}: {
  parallaxX?: MotionValue<number>;
  parallaxY?: MotionValue<number>;
}) {
  const reduced = usePrefersReducedMotion();
  const fallbackX = useSpring(0, { stiffness: 120, damping: 20 });
  const fallbackY = useSpring(0, { stiffness: 120, damping: 20 });
  const px = parallaxX ?? fallbackX;
  const py = parallaxY ?? fallbackY;
  const inverseX = useTransform(px, (v) => -v * 0.7);
  const inverseY = useTransform(py, (v) => -v * 0.7);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative hidden h-full w-72 shrink-0 flex-col justify-center gap-3.5 lg:flex"
    >
      <motion.div
        style={reduced ? undefined : { x: px, y: py }}
        initial={reduced ? undefined : { opacity: 0, y: 18 }}
        animate={
          reduced
            ? undefined
            : {
                opacity: 1,
                y: [0, -6, 0],
              }
        }
        transition={
          reduced
            ? undefined
            : {
                opacity: { duration: 0.45, delay: 0.1 },
                y: { duration: 5.5, repeat: Infinity, ease: "easeInOut" },
              }
        }
        className="rounded-card border border-outline-variant bg-white/95 p-3.5 text-[#0b0b0b] shadow-lift backdrop-blur-md dark:border-white/15 dark:bg-[#141414]/92 dark:text-[#f5f5f5]"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#0b0b0b] dark:text-white">
            Verified Atelier
          </span>
          <span className="rounded-pill bg-success-container px-2 py-0.5 font-mono text-[10px] font-semibold text-success dark:bg-[#2a2a2a] dark:text-white">
            99.4% ★
          </span>
        </div>
        <p className="mt-1.5 font-display text-base font-medium text-[#0b0b0b] dark:text-[#f5f5f5]">
          SoundCraft Global
        </p>
        <p className="text-[11px] text-[#525252] dark:text-[#a8a8a8]">
          Bengaluru · 4,800+ global orders
        </p>
      </motion.div>

      <motion.div
        style={reduced ? undefined : { x: inverseX, y: inverseY }}
        initial={reduced ? undefined : { opacity: 0, y: 18 }}
        animate={
          reduced
            ? undefined
            : {
                opacity: 1,
                y: [0, 6, 0],
              }
        }
        transition={
          reduced
            ? undefined
            : {
                opacity: { duration: 0.45, delay: 0.25 },
                y: { duration: 6.2, repeat: Infinity, ease: "easeInOut" },
              }
        }
        className="ml-6 rounded-card border border-outline-variant bg-white/95 p-3.5 text-[#0b0b0b] shadow-lift backdrop-blur-md dark:border-white/15 dark:bg-[#141414]/90 dark:text-[#f5f5f5]"
      >
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#525252] dark:text-white/70">
          Live Multi-Currency
        </span>
        <div className="mt-1.5 flex items-baseline justify-between font-mono text-xs font-medium tabular-nums text-[#0b0b0b] dark:text-white">
          <span>₹12,499</span>
          <span className="text-[#737373] dark:text-white/55">↔</span>
          <span>$149.99</span>
          <span className="text-[#737373] dark:text-white/55">↔</span>
          <span>£114.99</span>
        </div>
      </motion.div>
    </div>
  );
}
