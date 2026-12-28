"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Product, ProductEdition, ProductReview } from "@/types";
import { apiFetch, emitZoviaSync } from "@/lib/api";
import { useCurrency } from "@/lib/currency";
import { cn } from "@/lib/cn";
import { Price } from "@/components/Price";
import { ShareProductButton } from "@/components/ShareProductButton";
import { useToast } from "@/components/Toast";
import { Cart, Check, Heart, Shield, Shipping } from "@/components/icons";

const DEFAULT_COLORS = ["Deep Navy & Brushed Silver", "Obsidian Matte", "Warm Sand"];
const DEFAULT_EDITIONS: ProductEdition[] = [
  { id: "std", label: "Standard Edition", extraInr: 0 },
  { id: "pro", label: "Studio Care + Gift Box", extraInr: 1500 },
];
const DEFAULT_REVIEWS: ProductReview[] = [
  {
    id: "rev-1",
    author: "Rohan Deshmukh",
    location: "Bengaluru",
    rating: 5,
    comment:
      "Build quality exceeded expectations and multi-currency invoice for my company expense was instant.",
  },
  {
    id: "rev-2",
    author: "Claire Bennett",
    location: "London",
    rating: 5,
    comment:
      "Arrived in London in 4 days with zero surprise customs fees. Thoughtful packaging from an independent maker.",
  },
];

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function ProductDetailClient({ product }: { product: Product }) {
  const { toast } = useToast();
  const { formatPrice } = useCurrency();

  const gallery = product.gallery?.length
    ? product.gallery
    : [
        product.image,
        "/images/hero-lifestyle.svg",
        "/images/spotlight-vessel.svg",
        "/images/product-bag.svg",
      ];
  const colors = product.colors?.length ? product.colors : DEFAULT_COLORS;
  const editions = product.editions?.length ? product.editions : DEFAULT_EDITIONS;
  const reviews = product.customerReviews?.length
    ? product.customerReviews
    : DEFAULT_REVIEWS;

  const [selectedImage, setSelectedImage] = useState(gallery[0]);
  const [selectedColor, setSelectedColor] = useState(colors[0]);
  const [selectedEdition, setSelectedEdition] = useState(editions[0]);
  const [wishlisted, setWishlisted] = useState(false);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    apiFetch<{ ids: string[] }>("/api/wishlist")
      .then((res) => {
        if (Array.isArray(res.ids)) {
          setWishlisted(res.ids.includes(product.id));
        }
      })
      .catch(() => {});
  }, [product.id]);
  const [pinCode, setPinCode] = useState("560001");
  const [deliveryWindow, setDeliveryWindow] = useState(
    "Thu, Dec 26 – Sat, Dec 28",
  );

  const activePriceInr = product.priceInr + selectedEdition.extraInr;
  const originalPriceInr = product.originalPriceInr
    ? product.originalPriceInr + selectedEdition.extraInr
    : Math.round(activePriceInr * 1.25);
  const discountLabel = product.discountLabel ?? "20% OFF";
  const categoryLabel = product.category ?? "Curated Catalog";

  function checkPinCode() {
    const clean = pinCode.trim();
    if (!clean) {
      toast("Enter a valid PIN or ZIP code");
      return;
    }
    const isExpress = clean.startsWith("56") || clean.startsWith("40") || clean.startsWith("10");
    const nextWindow = isExpress
      ? "Thu, Dec 26 – Sat, Dec 28 (Express)"
      : "Mon, Dec 30 – Thu, Jan 2";
    setDeliveryWindow(nextWindow);
    toast(`Delivery updated for ${clean}: ${nextWindow}`);
  }

  return (
    <div className="flex flex-col gap-10">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="text-xs text-variant">
        <Link href="/" className="transition-colors hover:text-primary">
          Home
        </Link>{" "}
        /{" "}
        <Link href="/products" className="transition-colors hover:text-primary">
          {categoryLabel}
        </Link>{" "}
        / <span className="font-medium text-ink">{product.title}</span>
      </nav>

      {/* Main 2-column Product Showcase */}
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        {/* Image Gallery */}
        <div className="flex flex-col gap-3 lg:col-span-6">
          <div className="relative aspect-square overflow-hidden rounded-card border border-outline-variant bg-surface shadow-base">
            <Image
              src={selectedImage}
              alt={product.imageAlt}
              fill
              priority
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
          <div className="grid grid-cols-4 gap-3">
            {gallery.map((img, idx) => {
              const isSelected = img === selectedImage;
              return (
                <button
                  key={`${img}-${idx}`}
                  type="button"
                  onClick={() => setSelectedImage(img)}
                  aria-label={`View image ${idx + 1}`}
                  aria-pressed={isSelected}
                  className={cn(
                    "relative aspect-square overflow-hidden rounded-input bg-surface transition-all",
                    isSelected
                      ? "border-2 border-primary shadow-sm"
                      : "border border-outline-variant hover:border-primary/60",
                  )}
                >
                  <Image
                    src={img}
                    alt={`${product.title} view ${idx + 1}`}
                    fill
                    sizes="120px"
                    className="object-cover"
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Product Info & Buy Box */}
        <div className="flex flex-col gap-6 rounded-card border border-outline-variant bg-surface p-6 shadow-base lg:col-span-6">
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-pill bg-primary-tint px-2.5 py-1 text-xs font-medium text-on-primary-tint">
                <Shield className="h-3.5 w-3.5" />
                <span>Top Rated Seller</span>
              </span>
              <span className="text-xs tabular-nums text-variant">
                {product.rating.toFixed(1)} ★ · {product.reviews} verified reviews
              </span>
            </div>
            <h1 className="font-display text-3xl leading-tight text-ink lg:text-4xl">
              {product.title}
            </h1>
            <p className="text-sm leading-relaxed text-variant">
              {product.description ??
                `Crafted by ${product.maker} in ${product.location}. Verified international shipping with 14-day doorstep returns and multi-currency buyer protection.`}
            </p>
          </div>

          {/* Pricing */}
          <div className="flex flex-wrap items-baseline gap-3 border-y border-outline-variant/70 py-4">
            <Price inr={activePriceInr} className="text-3xl font-semibold" />
            <span className="font-mono text-base text-variant line-through tabular-nums">
              {formatPrice(originalPriceInr)}
            </span>
            <span className="rounded-pill bg-success-container px-2.5 py-0.5 text-xs font-semibold text-success">
              {discountLabel}
            </span>
          </div>

          {/* Variants */}
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <span className="text-xs font-semibold text-ink">
                Color:{" "}
                <span className="font-normal text-variant">{selectedColor}</span>
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {colors.map((color) => {
                  const active = color === selectedColor;
                  const shortLabel = color.split("&")[0].trim();
                  return (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setSelectedColor(color)}
                      aria-pressed={active}
                      className={cn(
                        "rounded-input px-3.5 py-2 text-xs font-medium transition-colors",
                        active
                          ? "border-2 border-primary bg-primary-tint text-on-primary-tint"
                          : "border border-outline-variant bg-surface text-ink hover:border-primary",
                      )}
                    >
                      {shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <span className="text-xs font-semibold text-ink">Edition</span>
              <div className="flex flex-wrap items-center gap-2">
                {editions.map((ed) => {
                  const active = ed.id === selectedEdition.id;
                  return (
                    <button
                      key={ed.id}
                      type="button"
                      onClick={() => setSelectedEdition(ed)}
                      aria-pressed={active}
                      className={cn(
                        "rounded-input px-3.5 py-2 text-xs font-medium transition-colors",
                        active
                          ? "border-2 border-primary bg-primary-tint text-on-primary-tint"
                          : "border border-outline-variant bg-surface text-ink hover:border-primary",
                      )}
                    >
                      {ed.label}
                      {ed.extraInr > 0
                        ? ` (+${formatPrice(ed.extraInr)})`
                        : ""}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Delivery Estimate */}
          <div className="flex flex-col gap-2.5 rounded-input bg-background/70 p-4">
            <div className="flex items-center gap-2">
              <Shipping className="h-4.5 w-4.5 shrink-0 text-primary" />
              <span className="text-sm font-medium text-ink">
                Estimated delivery: {deliveryWindow}
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <input
                type="text"
                value={pinCode}
                onChange={(e) => setPinCode(e.target.value)}
                aria-label="Delivery PIN or ZIP code"
                className="w-36 rounded-input border border-outline-variant bg-surface px-3 py-1.5 font-mono text-xs text-ink focus:border-primary focus:outline-none"
              />
              <button
                type="button"
                onClick={checkPinCode}
                className="text-xs font-semibold text-primary hover:underline"
              >
                Check PIN / ZIP
              </button>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              disabled={adding}
              onClick={async () => {
                setAdding(true);
                try {
                  await apiFetch("/api/cart", {
                    method: "POST",
                    body: JSON.stringify({
                      productId: product.id,
                      variant: `${selectedColor.split("&")[0].trim()} · ${selectedEdition.label}`,
                      qty: 1,
                    }),
                  });
                  emitZoviaSync();
                  toast(
                    `${product.title} (${selectedEdition.label}) added to cart`,
                  );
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
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-input bg-primary px-6 py-3.5 text-sm font-semibold text-surface shadow-base transition-colors hover:bg-primary-container disabled:opacity-60"
            >
              <Cart className="h-4.5 w-4.5" />
              <span>{adding ? "Adding…" : "Add to cart"}</span>
            </button>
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
                "inline-flex h-12 w-12 items-center justify-center rounded-input border transition-colors",
                wishlisted
                  ? "border-primary bg-primary-tint text-primary"
                  : "border-outline-variant bg-surface text-ink hover:border-primary",
              )}
            >
              <Heart
                className="h-5 w-5"
                fill={wishlisted ? "currentColor" : "none"}
              />
            </button>
            <ShareProductButton productId={product.id} title={product.title} />
          </div>

          {/* Seller Information */}
          <div className="flex items-center justify-between gap-4 border-t border-outline-variant/70 pt-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-tint text-sm font-semibold text-primary">
                {getInitials(product.maker)}
              </div>
              <div>
                <p className="text-sm font-semibold text-ink">
                  {product.maker}
                </p>
                <p className="text-xs text-variant">
                  {product.location} ·{" "}
                  {product.sellerPositive ?? "99.1% positive ratings"}
                </p>
              </div>
            </div>
            <Link
              href="/products"
              className="text-xs font-semibold text-primary hover:underline"
            >
              Visit store
            </Link>
          </div>
        </div>
      </div>

      {/* Verified Customer Reviews */}
      <section className="flex flex-col gap-4 rounded-card border border-outline-variant bg-surface p-6 shadow-base">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-display text-2xl text-ink">
            Verified Customer Reviews ({product.reviews})
          </h2>
          <span className="rounded-pill bg-success-container px-3 py-1 text-xs font-semibold tabular-nums text-success">
            {product.rating.toFixed(1)} out of 5 ★
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {reviews.map((rev) => (
            <article
              key={rev.id}
              className="flex flex-col gap-2 rounded-input bg-background/70 p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-semibold text-ink">
                  {rev.author} · {rev.location}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-success">
                  <Check className="h-3.5 w-3.5" />
                  Verified Purchase · {rev.rating} ★
                </span>
              </div>
              <p className="text-sm leading-relaxed text-variant">
                {rev.comment}
              </p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
