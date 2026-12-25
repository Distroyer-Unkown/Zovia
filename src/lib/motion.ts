import { useReducedMotion } from "framer-motion";
import type { Transition, Variants } from "framer-motion";

/** Design-system motion tokens. */
export const EASE_SURFACE = [0.2, 0, 0, 1] as const;
export const DUR = {
  state: 0.12, // 120ms
  surface: 0.22, // 220ms
  exit: 0.16, // 160ms
} as const;

export function usePrefersReducedMotion(): boolean {
  return useReducedMotion() ?? false;
}

/** Transition presets matching the spec: 220ms surface enter, 160ms exit. */
export const enter: Transition = {
  duration: DUR.surface,
  ease: EASE_SURFACE,
};
export const exit: Transition = {
  duration: DUR.exit,
  ease: "easeIn",
};

/**
 * Fade + rise for a single element. Transform is omitted when the user
 * prefers reduced motion; opacity still fades unless disabled globally.
 */
export function fadeUp(over?: { delay?: number }): Variants {
  const reduced = usePrefersReducedMotion();
  const delay = over?.delay ?? 0;
  return {
    hidden: { opacity: 0, ...(reduced ? {} : { y: 24 }) },
    visible: {
      opacity: 1,
      ...(reduced ? {} : { y: 0 }),
      transition: { ...enter, delay: reduced ? 0 : delay },
    },
  };
}

/** Parent variant that staggers its children's enter by `stagger` seconds. */
export function staggerChildren(stagger = 0.06, delay = 0): Variants {
  return {
    hidden: {},
    visible: {
      transition: { staggerChildren: stagger, delayChildren: delay },
    },
  };
}
