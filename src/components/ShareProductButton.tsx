"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/cn";
import { useToast } from "./Toast";

interface ShareProductButtonProps {
  productId: string;
  title: string;
  compact?: boolean;
  className?: string;
}

const SPRING_BLOOM = {
  type: "spring" as const,
  stiffness: 460,
  damping: 28,
  mass: 0.7,
};

export function ShareProductButton({
  productId,
  title,
  compact = false,
  className,
}: ShareProductButtonProps) {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function getProductUrl() {
    if (typeof window === "undefined") return `/products/${productId}`;
    return `${window.location.origin}/products/${encodeURIComponent(productId)}`;
  }

  function handleTriggerClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    setOpen((v) => !v);
  }

  function copyLink() {
    const url = getProductUrl();
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopied(true);
    toast("Product link copied");
    window.setTimeout(() => {
      setCopied(false);
      setOpen(false);
    }, 900);
  }

  const shareUrl = getProductUrl();
  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedText = encodeURIComponent(`Check out ${title} on Zovia: `);

  // Symmetric radial bloom: quarter-circle up-right when compact (bottom-left of card),
  // centered symmetric arc above the trigger on the product detail page.
  const coords = compact
    ? [
        { x: 11, y: -103 },
        { x: 52, y: -90 },
        { x: 84, y: -61 },
        { x: 102, y: -22 },
      ]
    : [
        { x: -74, y: -42 },
        { x: -28, y: -76 },
        { x: 28, y: -76 },
        { x: 74, y: -42 },
      ];

  const petals: Array<{
    id: string;
    label: string;
    x: number;
    y: number;
    icon: React.ReactNode;
    href?: string;
    onClick?: () => void;
  }> = [
    {
      id: "copy",
      label: copied ? "Copied!" : "Copy Link",
      ...coords[0],
      onClick: copyLink,
      icon: (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="9" y="9" width="13" height="13" rx="2" />
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
        </svg>
      ),
    },
    {
      id: "whatsapp",
      label: "WhatsApp",
      ...coords[1],
      href: `https://wa.me/?text=${encodedText}${encodedUrl}`,
      icon: (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z" />
        </svg>
      ),
    },
    {
      id: "telegram",
      label: "Telegram",
      ...coords[2],
      href: `https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`,
      icon: (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="m22 2-7 20-4-9-9-4Z" />
          <path d="M22 2 11 13" />
        </svg>
      ),
    },
    {
      id: "x",
      label: "Share on X",
      ...coords[3],
      href: `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`,
      icon: (
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      ),
    },
  ];

  return (
    <div ref={ref} className={cn("relative", className)}>
      <button
        type="button"
        onClick={handleTriggerClick}
        aria-label={open ? "Close share options" : `Share ${title}`}
        aria-expanded={open}
        className={cn(
          "relative z-20 inline-flex items-center justify-center border border-outline-variant bg-surface text-ink transition-transform duration-150 active:scale-95 hover:border-primary hover:text-primary",
          open && "border-primary bg-primary-tint text-primary",
          compact
            ? "h-8 w-8 rounded-full shadow-sm"
            : "h-12 w-12 rounded-full",
        )}
      >
        {open ? (
          <svg
            viewBox="0 0 24 24"
            className={compact ? "h-4 w-4" : "h-5 w-5"}
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        ) : (
          <svg
            viewBox="0 0 24 24"
            className={compact ? "h-4 w-4" : "h-5 w-5"}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="18" cy="5" r="3" />
            <circle cx="6" cy="12" r="3" />
            <circle cx="18" cy="19" r="3" />
            <path d="m8.59 13.51 6.83 3.98M15.41 6.51l-6.82 3.98" />
          </svg>
        )}
      </button>

      {/* 120fps Radial Share Bloom */}
      <AnimatePresence>
        {open && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center"
          >
            {petals.map((p, idx) => {
              const commonClass = cn(
                "pointer-events-auto absolute flex items-center justify-center rounded-full border border-outline-variant bg-surface text-ink shadow-lift transition-colors hover:border-primary hover:bg-primary hover:text-surface will-change-transform",
                compact ? "h-9 w-9" : "h-10 w-10",
              );
              if (p.href) {
                return (
                  <motion.a
                    key={p.id}
                    href={p.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={p.label}
                    aria-label={p.label}
                    onClick={() => setOpen(false)}
                    initial={{ opacity: 0, scale: 0.3, x: 0, y: 0 }}
                    animate={{ opacity: 1, scale: 1, x: p.x, y: p.y }}
                    exit={{ opacity: 0, scale: 0.3, x: 0, y: 0 }}
                    transition={{ ...SPRING_BLOOM, delay: idx * 0.025 }}
                    className={commonClass}
                  >
                    {p.icon}
                  </motion.a>
                );
              }
              return (
                <motion.button
                  key={p.id}
                  type="button"
                  title={p.label}
                  aria-label={p.label}
                  onClick={p.onClick}
                  initial={{ opacity: 0, scale: 0.3, x: 0, y: 0 }}
                  animate={{ opacity: 1, scale: 1, x: p.x, y: p.y }}
                  exit={{ opacity: 0, scale: 0.3, x: 0, y: 0 }}
                  transition={{ ...SPRING_BLOOM, delay: idx * 0.025 }}
                  className={cn(
                    commonClass,
                    copied && "border-success bg-success-container text-success",
                  )}
                >
                  {p.icon}
                </motion.button>
              );
            })}
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
