"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import type { Product } from "@/types";
import { apiFetch, emitZoviaSync } from "@/lib/api";
import { useCompare } from "@/lib/compare";
import { useQuickView } from "@/lib/quickview";
import { cn } from "@/lib/cn";
import { EASE_SURFACE, DUR, usePrefersReducedMotion } from "@/lib/motion";
import { Price } from "./Price";
import { RatingBadge } from "./RatingBadge";
import { DealBadge } from "./DealBadge";
import { ShareProductButton } from "./ShareProductButton";
import { useToast } from "./Toast";
import { Cart, Heart } from "./icons";

/** Tiny valid PNG so next/image `placeholder="blur"` has something to scale. */
const BLUR =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0CwAAAAASUVORK5CYII=";

interface ProductCardProps {
  product: Product;
  /** Position within a staggered list (0-based). */
  index?: number;
  onAddToCart?: (product: Product) => void;
  showWishlist?: boolean;
  initialWishlisted?: boolean;
  /** When true, clicking the product expands it in a 120fps Quick-View info modal instead of navigating away. */
  expandOnClick?: boolean;
  className?: string;
}

/**
 * Reusable product card: square image, location + rating row, locale-aware
 * price with deal tag, and a full-width outlined Add-to-cart button.
 * Hover: card lifts, shadow deepens, image scales to 1.03.
 */
export function ProductCard({
  product,
  index = 0,
  onAddToCart,
  showWishlist = false,
  initialWishlisted = false,
  expandOnClick = false,
  className,
}: ProductCardProps) {
  const { toast } = useToast();
  const { isCompared, toggleCompare } = useCompare();
  const { openQuickView } = useQuickView();
  const reduced = usePrefersReducedMotion();
  const [loaded, setLoaded] = useState(false);
  const [wishlisted, setWishlisted] = useState(initialWishlisted);
  const [adding, setAdding] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const compared = isCompared(product.id);

  useEffect(() => {
    setWishlisted(initialWishlisted);
  }, [initialWishlisted]);

  const delay = reduced ? 0 : index * 0.06;
  const from = reduced ? { opacity: 0 } : { opacity: 0, y: 24 };

  return (
    <motion.article
      initial={from}
      whileInView={{ opacity: 1, y: 0 }}
      whileHover={reduced ? undefined : { y: -4 }}
      whileTap={reduced ? undefined : { scale: 0.985 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: DUR.surface, ease: EASE_SURFACE, delay }}
      className={cn("h-full", className)}
    >
      <div className="group flex h-full flex-col overflow-hidden rounded-card border border-outline-variant/60 bg-surface shadow-base transition-all duration-200 ease-[var(--ease-surface)] hover:shadow-lift">
        {/* Media */}
        <div className="relative aspect-[4/5] overflow-hidden bg-seafoam/40 sm:aspect-square">
          {!loaded && <div className="shimmer absolute inset-0" aria-hidden />}
          {expandOnClick ? (
            <button
              type="button"
              onClick={() => openQuickView(product)}
              aria-label={`Inspect ${product.title}`}
              className="block h-full w-full cursor-pointer text-left"
            >
              <Image
                src={product.image}
                alt={product.imageAlt}
                fill
                sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                className="object-cover transition-transform duration-500 ease-[var(--ease-surface)] group-hover:scale-[1.04]"
                placeholder="blur"
                blurDataURL={BLUR}
                onLoadingComplete={() => setLoaded(true)}
              />
            </button>
          ) : (
            <Link href={`/products/${product.id}`} className="block h-full w-full">
              <Image
                src={product.image}
                alt={product.imageAlt}
                fill
                sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                className="object-cover transition-transform duration-500 ease-[var(--ease-surface)] group-hover:scale-[1.04]"
                placeholder="blur"
                blurDataURL={BLUR}
                onLoadingComplete={() => setLoaded(true)}
              />
            </Link>
          )}
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleCompare(product);
            }}
            aria-pressed={compared}
            className={cn(
              "absolute left-2.5 top-2.5 rounded-full px-2.5 py-1 text-[11px] font-semibold backdrop-blur-md transition-all",
              compared
                ? "bg-primary text-surface shadow-base"
                : "bg-surface/85 text-ink opacity-90 hover:bg-surface sm:opacity-0 sm:group-hover:opacity-100",
            )}
          >
            {compared ? "✓ Comparing" : "+ Compare"}
          </button>
          <div className="absolute bottom-2.5 left-2.5">
            <ShareProductButton
              productId={product.id}
              title={product.title}
              compact
              className="opacity-90 transition-opacity sm:opacity-0 sm:group-hover:opacity-100"
            />
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              openQuickView(product);
            }}
            className="absolute bottom-2.5 right-2.5 rounded-full bg-surface/85 px-2.5 py-1 text-[11px] font-semibold text-ink opacity-90 backdrop-blur-md transition-all hover:bg-surface sm:opacity-0 sm:group-hover:opacity-100"
          >
            Quick View
          </button>
          {showWishlist && (
            <button
              type="button"
              onClick={async () => {
                const next = !wishlisted;
                setWishlisted(next);
                try {
                  const res = await apiFetch<{ saved: boolean }>("/api/wishlist", {
                    method: "POST",
                    body: JSON.stringify({ productId: product.id }),
                  });
                  setWishlisted(res.saved);
                  emitZoviaSync();
                  toast(
                    res.saved
                      ? `${product.title} saved to wishlist`
                      : `${product.title} removed from wishlist`,
                  );
                } catch (err) {
                  setWishlisted(!next);
                  toast(
                    err instanceof Error
                      ? err.message
                      : "Could not update wishlist",
                  );
                }
              }}
              aria-label={wishlisted ? "Remove from wishlist" : "Save to wishlist"}
              aria-pressed={wishlisted}
              className={cn(
                "absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-surface/90 shadow-sm transition-colors duration-150",
                wishlisted
                  ? "text-primary"
                  : "text-variant hover:text-primary",
              )}
            >
              <Heart
                className="h-4.5 w-4.5"
                fill={wishlisted ? "currentColor" : "none"}
              />
            </button>
          )}
        </div>

        {/* Body */}
        <div className="flex flex-1 flex-col gap-1 p-2.5 sm:gap-1.5 sm:p-4">
          <div className="flex items-center justify-between gap-1.5">
            <span className="truncate font-mono text-[10px] tracking-[0.12em] text-variant sm:text-[11px]">
              {product.location}
            </span>
            <RatingBadge rating={product.rating} reviews={product.reviews} />
          </div>
          <h3 className="line-clamp-2 font-display text-sm leading-snug text-ink sm:text-lg">
            {expandOnClick ? (
              <button
                type="button"
                onClick={() => openQuickView(product)}
                className="text-left transition-colors hover:text-primary"
              >
                {product.title}
              </button>
            ) : (
              <Link
                href={`/products/${product.id}`}
                className="transition-colors hover:text-primary"
              >
                {product.title}
              </Link>
            )}
          </h3>
          <p className="truncate text-[11px] text-variant sm:text-xs">
            by {product.maker}
          </p>

          <div className="mt-auto flex items-center justify-between gap-2 pt-2 sm:gap-3 sm:pt-3">
            <Price inr={product.priceInr} className="text-sm sm:text-base" />
            {product.tag && (
              <span className="hidden sm:inline-flex">
                <DealBadge tag={product.tag} />
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={adding}
            onClick={async () => {
              if (onAddToCart) {
                onAddToCart(product);
                return;
              }
              setAdding(true);
              try {
                await apiFetch("/api/cart", {
                  method: "POST",
                  body: JSON.stringify({ productId: product.id, qty: 1 }),
                });
                emitZoviaSync();
                setJustAdded(true);
                window.setTimeout(() => setJustAdded(false), 1400);
                toast(`${product.title} added to cart`);
              } catch (err) {
                toast(
                  err instanceof Error
                    ? err.message
                    : "Could not add item to cart",
                );
              } finally {
                setAdding(false);
              }
            }}
            aria-label={`Add ${product.title} to cart`}
            className={cn(
              "mt-2.5 inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-full border text-[11px] font-semibold transition-all duration-150 active:scale-[0.98] disabled:opacity-60 sm:mt-3 sm:h-9 sm:text-xs",
              justAdded
                ? "border-success bg-success-container text-success"
                : "border-outline-variant bg-surface text-ink hover:border-primary hover:bg-primary hover:text-surface",
            )}
          >
            <Cart className="h-4 w-4" />
            {adding ? "Adding…" : justAdded ? "✓ Added to bag" : "Add to cart"}
          </button>
        </div>
      </div>
    </motion.article>
  );
}
