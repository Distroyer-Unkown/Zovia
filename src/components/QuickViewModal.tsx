"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { apiFetch, emitZoviaSync } from "@/lib/api";
import { useCurrency } from "@/lib/currency";
import { useQuickView } from "@/lib/quickview";
import { cn } from "@/lib/cn";
import { useToast } from "./Toast";
import { ShareProductButton } from "./ShareProductButton";
import { Cart, Heart } from "./icons";

export function QuickViewModal() {
  const { quickViewProduct, closeQuickView, openCartDrawer } = useQuickView();
  const { formatPrice } = useCurrency();
  const { toast } = useToast();

  const [selectedEdition, setSelectedEdition] = useState<string>("");
  const [adding, setAdding] = useState(false);
  const [wishlisted, setWishlisted] = useState(false);
  const [alertEmail, setAlertEmail] = useState("");
  const [showAlertInput, setShowAlertInput] = useState(false);
  const [subscribingAlert, setSubscribingAlert] = useState(false);

  useEffect(() => {
    if (!quickViewProduct) return;
    setSelectedEdition(
      quickViewProduct.editions?.[0]?.label ??
        quickViewProduct.colors?.[0] ??
        "Standard Edition",
    );
    setShowAlertInput(false);
    setWishlisted(false);
    apiFetch<{ ids: string[] }>("/api/wishlist")
      .then((res) => {
        if (Array.isArray(res.ids)) {
          setWishlisted(res.ids.includes(quickViewProduct.id));
        }
      })
      .catch(() => {});
  }, [quickViewProduct]);

  const product = quickViewProduct;

  async function handleToggleWishlist() {
    if (!product) return;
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
      toast(err instanceof Error ? err.message : "Could not update wishlist");
    }
  }

  async function handleAddToCart() {
    if (!product) return;
    setAdding(true);
    try {
      await apiFetch("/api/cart", {
        method: "POST",
        body: JSON.stringify({
          productId: product.id,
          variant: selectedEdition || "Standard Edition",
          qty: 1,
        }),
      });
      emitZoviaSync();
      toast(`${product.title} added to cart`);
      closeQuickView();
      openCartDrawer();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not add to cart");
    } finally {
      setAdding(false);
    }
  }

  async function handlePriceAlert() {
    if (!product) return;
    setSubscribingAlert(true);
    try {
      const res = await apiFetch<{ message: string }>("/api/alerts/price-drop", {
        method: "POST",
        body: JSON.stringify({
          productId: product.id,
          email: alertEmail.trim() || undefined,
        }),
      });
      toast(res.message);
      setShowAlertInput(false);
      setAlertEmail("");
    } catch (err) {
      toast(
        err instanceof Error
          ? err.message
          : "Could not enable price-drop alert",
      );
    } finally {
      setSubscribingAlert(false);
    }
  }

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={`Quick view ${product.title}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={closeQuickView}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: "spring", stiffness: 400, damping: 32, mass: 0.75 }}
            onClick={(e) => e.stopPropagation()}
            className="grid w-full max-w-2xl grid-cols-1 overflow-visible rounded-card border border-outline-variant bg-surface shadow-lift will-change-transform md:grid-cols-12"
          >
        <div className="relative aspect-square overflow-hidden rounded-t-card bg-seafoam/40 md:col-span-5 md:aspect-auto md:rounded-l-card md:rounded-tr-none">
          <Image
            src={product.image}
            alt={product.imageAlt}
            fill
            sizes="(min-width: 768px) 280px, 100vw"
            className="object-cover"
          />
        </div>

        <div className="flex flex-col justify-between gap-4 p-6 md:col-span-7">
          <div className="flex flex-col gap-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-variant">
                  {product.maker} · {product.location}
                </p>
                <h2 className="mt-0.5 font-display text-2xl leading-snug text-ink">
                  {product.title}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close quick view"
                onClick={closeQuickView}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-variant hover:bg-seafoam/60 hover:text-ink"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-4.5 w-4.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                >
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="flex items-baseline gap-2.5">
              <span className="font-display text-2xl font-semibold tabular-nums text-ink">
                {formatPrice(product.priceInr)}
              </span>
              {product.originalPriceInr && (
                <span className="text-sm text-variant line-through tabular-nums">
                  {formatPrice(product.originalPriceInr)}
                </span>
              )}
              <span className="ml-auto text-xs font-medium text-variant">
                ★ {product.rating.toFixed(1)} ({product.reviews})
              </span>
            </div>

            {product.description && (
              <p className="line-clamp-3 text-xs leading-relaxed text-variant">
                {product.description}
              </p>
            )}

            {(product.editions?.length || product.colors?.length) && (
              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-ink">Option</span>
                <div className="flex flex-wrap gap-1.5">
                  {(
                    product.editions?.map((e) => e.label) ??
                    product.colors ??
                    []
                  ).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setSelectedEdition(opt)}
                      className={cn(
                        "rounded-pill border px-3 py-1 text-xs font-medium transition-colors",
                        selectedEdition === opt
                          ? "border-primary bg-primary-tint text-on-primary-tint"
                          : "border-outline-variant text-ink hover:border-primary/60",
                      )}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-2.5 border-t border-outline-variant pt-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={adding}
                onClick={handleAddToCart}
                className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-input bg-primary px-4 text-sm font-semibold text-surface transition-colors hover:bg-primary-container disabled:opacity-60"
              >
                <Cart className="h-4 w-4" />
                <span>{adding ? "Adding…" : "Add to cart"}</span>
              </button>
              <Link
                href={`/products/${product.id}`}
                onClick={closeQuickView}
                className="inline-flex h-10 items-center justify-center rounded-input border border-outline-variant px-3.5 text-xs font-semibold text-ink transition-colors hover:border-primary"
              >
                Full details
              </Link>
              <button
                type="button"
                onClick={handleToggleWishlist}
                aria-label={
                  wishlisted ? "Remove from wishlist" : "Save to wishlist"
                }
                aria-pressed={wishlisted}
                className={cn(
                  "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-colors",
                  wishlisted
                    ? "border-primary bg-primary-tint text-primary"
                    : "border-outline-variant bg-surface text-ink hover:border-primary hover:text-primary",
                )}
              >
                <Heart
                  className="h-4.5 w-4.5"
                  fill={wishlisted ? "currentColor" : "none"}
                />
              </button>
              <ShareProductButton productId={product.id} title={product.title} />
            </div>

            {!showAlertInput ? (
              <button
                type="button"
                onClick={() => setShowAlertInput(true)}
                className="inline-flex items-center justify-center gap-1.5 text-xs font-medium text-primary hover:underline"
              >
                <Heart className="h-3.5 w-3.5" />
                <span>Notify me on price drop</span>
              </button>
            ) : (
              <div className="flex gap-2">
                <input
                  type="email"
                  value={alertEmail}
                  onChange={(e) => setAlertEmail(e.target.value)}
                  placeholder="Email (optional if signed in)"
                  className="flex-1 rounded-input border border-outline-variant bg-background px-3 py-1.5 text-xs text-ink focus:border-primary focus:outline-none"
                />
                <button
                  type="button"
                  disabled={subscribingAlert}
                  onClick={handlePriceAlert}
                  className="rounded-input bg-primary-tint px-3 py-1.5 text-xs font-semibold text-on-primary-tint hover:bg-primary/20"
                >
                  {subscribingAlert ? "Saving…" : "Notify me"}
                </button>
              </div>
            )}
          </div>
        </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
