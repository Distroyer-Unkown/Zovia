"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { useToast } from "./Toast";

interface ShareProductButtonProps {
  productId: string;
  title: string;
  compact?: boolean;
  className?: string;
}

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

  async function handleTriggerClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();

    const url = getProductUrl();
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: `${title} — Zovia`,
          text: `Check out ${title} on Zovia`,
          url,
        });
        return;
      } catch {
        // User cancelled or share sheet unavailable — fall back to custom menu
      }
    }
    setOpen((v) => !v);
  }

  function copyLink() {
    const url = getProductUrl();
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopied(true);
    toast("Product link copied to clipboard");
    window.setTimeout(() => setCopied(false), 1800);
  }

  const shareUrl = getProductUrl();
  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedText = encodeURIComponent(`Check out ${title} on Zovia: `);

  const targets = [
    {
      name: "WhatsApp",
      href: `https://wa.me/?text=${encodedText}${encodedUrl}`,
    },
    {
      name: "X (Twitter)",
      href: `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`,
    },
    {
      name: "Telegram",
      href: `https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`,
    },
    {
      name: "Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
    },
  ];

  return (
    <div ref={ref} className={cn("relative", className)}>
      <button
        type="button"
        onClick={handleTriggerClick}
        aria-label={`Share ${title}`}
        aria-expanded={open}
        className={cn(
          "inline-flex items-center justify-center border border-outline-variant bg-surface text-ink transition-colors hover:border-primary hover:text-primary",
          compact
            ? "h-8 w-8 rounded-full shadow-sm"
            : "h-12 w-12 rounded-input",
        )}
      >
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
      </button>

      {open && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute right-0 top-[calc(100%+8px)] z-50 w-52 overflow-hidden rounded-card border border-outline-variant bg-surface p-2 shadow-lift"
          style={{ backgroundColor: "var(--color-surface)", backdropFilter: "none" }}
        >
          <p className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-variant">
            Share product
          </p>
          <button
            type="button"
            onClick={copyLink}
            className="flex w-full items-center justify-between rounded-input px-2.5 py-2 text-left text-xs font-semibold text-primary transition-colors hover:bg-primary-tint/70"
          >
            <span>{copied ? "Copied link!" : "Copy product link"}</span>
            <span className="font-mono text-[10px]">URL</span>
          </button>
          <div className="my-1 border-t border-outline-variant/60" />
          {targets.map((t) => (
            <a
              key={t.name}
              href={t.href}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="block rounded-input px-2.5 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-seafoam/70 hover:text-primary"
            >
              Share on {t.name}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
