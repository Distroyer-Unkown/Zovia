"use client";

import { useCallback, useState } from "react";
import type { Coupon } from "@/types";
import { cn } from "@/lib/cn";
import { useToast } from "./Toast";
import { Check, Copy } from "./icons";

interface CouponRowProps {
  coupon: Coupon;
  className?: string;
}

const toneClasses: Record<Coupon["tone"], string> = {
  success: "bg-success-container/60 border-success/25",
  seafoam: "bg-seafoam/70 border-primary/20",
};

/** A single ledger row: monospace code + description + a copy button. */
export function CouponRow({ coupon, className }: CouponRowProps) {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  const copy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(coupon.code);
      setCopied(true);
      toast(`Copied ${coupon.code} to your clipboard`);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast(`Use code ${coupon.code}`);
    }
  }, [coupon.code, toast]);

  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-card border p-3.5",
        toneClasses[coupon.tone],
        className,
      )}
    >
      <code
        className="font-mono text-sm font-semibold tracking-widest text-ink"
        aria-label={`Coupon code ${coupon.code}`}
      >
        {coupon.code}
      </code>
      <span className="flex-1 truncate text-xs text-variant">
        {coupon.label}
      </span>
      <button
        type="button"
        onClick={copy}
        aria-label={copied ? `${coupon.code} copied` : `Copy ${coupon.code}`}
        className={cn(
          "inline-flex h-8 items-center gap-1.5 rounded-input border px-2.5 text-xs font-medium transition-colors duration-150",
          copied
            ? "border-success/30 bg-surface text-success"
            : "border-outline-variant bg-surface/70 text-ink hover:border-primary hover:text-primary",
        )}
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5" />
            Copied ✓
          </>
        ) : (
          <>
            <Copy className="h-3.5 w-3.5" />
            Copy
          </>
        )}
      </button>
    </div>
  );
}
