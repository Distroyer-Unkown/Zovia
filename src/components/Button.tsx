"use client";

import { forwardRef, type ButtonHTMLAttributes } from "react";
import { motion, type MotionStyle } from "framer-motion";
import { cn } from "@/lib/cn";
import { usePrefersReducedMotion } from "@/lib/motion";

type Variant = "primary" | "secondary" | "icon";
type Size = "md" | "sm";

interface ButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "variant" | "style"> {
  variant?: Variant;
  size?: Size;
  style?: MotionStyle;
  /** Accessible name when an icon button has no visible label. */
  "aria-label"?: string;
}

const baseClasses =
  "inline-flex items-center justify-center gap-2 font-medium select-none " +
  "transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-primary " +
  "focus-visible:outline-offset-2 disabled:opacity-50 disabled:pointer-events-none";

const variantClasses: Record<Variant, string> = {
  primary:
    "bg-primary text-surface hover:bg-primary-container active:bg-primary-container rounded-input shadow-base",
  secondary:
    "bg-surface text-ink border border-outline-variant hover:border-primary hover:text-primary rounded-input shadow-base",
  icon: "text-ink hover:text-primary hover:bg-seafoam/60 rounded-full",
};

const sizeClasses: Record<Size, string> = {
  md: "h-11 px-5 text-sm",
  sm: "h-9 px-3.5 text-xs",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      variant = "primary",
      size = "md",
      className,
      children,
      type,
      style,
      onDrag,
      onDragStart,
      onDragEnd,
      onAnimationStart,
      onAnimationEnd,
      onTransitionEnd,
      ...rest
    },
    ref,
  ) {
    const reduced = usePrefersReducedMotion();
    const isIcon = variant === "icon";
    const sizeClass = isIcon ? "h-10 w-10" : sizeClasses[size];

    return (
      <motion.button
        ref={ref}
        type={type ?? "button"}
        style={style}
        // Framer tap scale is a transform — skip it under reduced motion.
        whileTap={reduced ? undefined : { scale: 0.97 }}
        transition={{ duration: 0.12, ease: "easeOut" }}
        className={cn(baseClasses, variantClasses[variant], sizeClass, className)}
        {...rest}
      >
        {children}
      </motion.button>
    );
  },
);
