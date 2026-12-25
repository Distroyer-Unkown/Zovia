"use client";

import { useCurrency } from "@/lib/currency";
import { cn } from "@/lib/cn";

interface PriceProps {
  /** Amount expressed in INR; converted to the active currency on render. */
  inr: number;
  className?: string;
  /** Render the struck-through original price (deals). */
  compareInr?: number;
}

/**
 * Locale-aware, currency-aware price. Uses tabular figures (Spline Sans Mono
 * via `font-mono` is optional; we keep tabular-nums for alignment) so that
 * prices re-render and stay aligned when the user switches currency.
 */
export function Price({ inr, className, compareInr }: PriceProps) {
  const { formatPrice, currency } = useCurrency();

  return (
    <span
      className={cn(
        "font-mono tabular-nums tracking-tight text-ink",
        className,
      )}
      lang="en"
      style={{ fontVariantNumeric: "tabular-nums" }}
      title={`INR-based price shown in ${currency}`}
    >
      {compareInr != null ? (
        <span className="flex items-baseline gap-1.5">
          <span className="text-variant line-through decoration-variant/70">
            {formatPrice(compareInr)}
          </span>
          <span className="font-semibold">{formatPrice(inr)}</span>
        </span>
      ) : (
        <span className="font-semibold">{formatPrice(inr)}</span>
      )}
    </span>
  );
}
