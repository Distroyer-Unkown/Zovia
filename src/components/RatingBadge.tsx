import { cn } from "@/lib/cn";
import { Star } from "./icons";

interface RatingBadgeProps {
  rating: number;
  reviews?: number;
  className?: string;
  /** Show the review count in parentheses. */
  showCount?: boolean;
}

/** Compact star + score (and optional review count). */
export function RatingBadge({
  rating,
  reviews,
  className,
  showCount = true,
}: RatingBadgeProps) {
  return (
    <span
      className={cn("inline-flex items-center gap-1 text-xs text-variant", className)}
      aria-label={`Rated ${rating} out of 5${
        reviews != null ? ` from ${reviews} reviews` : ""
      }`}
    >
      <Star className="h-3.5 w-3.5 text-warning" fill="currentColor" />
      <span className="font-mono tabular-nums font-medium text-ink">
        {rating.toFixed(1)}
      </span>
      {showCount && reviews != null && (
        <span className="text-variant/80">({reviews.toLocaleString("en-US")})</span>
      )}
    </span>
  );
}
