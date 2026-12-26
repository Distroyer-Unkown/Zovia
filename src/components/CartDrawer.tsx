"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { apiFetch, emitZoviaSync } from "@/lib/api";
import { useCurrency } from "@/lib/currency";
import { useQuickView } from "@/lib/quickview";
import { useToast } from "./Toast";
import { ArrowRight, Cart } from "./icons";

interface DrawerCartItem {
  id: string;
  productId: string;
  title: string;
  variant: string;
  unitPriceInr: number;
  qty: number;
  lineTotalInr: number;
  image: string;
  imageAlt: string;
}

export function CartDrawer() {
  const { cartDrawerOpen, closeCartDrawer } = useQuickView();
  const { formatPrice } = useCurrency();
  const { toast } = useToast();

  const [items, setItems] = useState<DrawerCartItem[]>([]);
  const [totalInr, setTotalInr] = useState(0);
  const [loading, setLoading] = useState(false);

  const loadCart = useCallback(() => {
    setLoading(true);
    apiFetch<{ items: DrawerCartItem[]; totalInr: number }>("/api/cart")
      .then((res) => {
        setItems(res.items ?? []);
        setTotalInr(res.totalInr ?? 0);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (cartDrawerOpen) {
      loadCart();
    }
  }, [cartDrawerOpen, loadCart]);

  if (!cartDrawerOpen) return null;

  async function updateQty(itemId: string, qty: number) {
    try {
      const res = await apiFetch<{ items: DrawerCartItem[]; totalInr: number }>(
        "/api/cart",
        {
          method: "PATCH",
          body: JSON.stringify({ itemId, qty }),
        },
      );
      setItems(res.items ?? []);
      setTotalInr(res.totalInr ?? 0);
      emitZoviaSync();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not update cart");
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart drawer"
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs"
      onClick={closeCartDrawer}
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-md flex-col border-l border-outline-variant bg-surface shadow-lift"
      >
        <div className="flex items-center justify-between border-b border-outline-variant px-5 py-4">
          <div className="flex items-center gap-2">
            <Cart className="h-5 w-5 text-primary" />
            <h2 className="font-display text-xl text-ink">Your Bag</h2>
          </div>
          <button
            type="button"
            aria-label="Close cart drawer"
            onClick={closeCartDrawer}
            className="flex h-8 w-8 items-center justify-center rounded-full text-variant hover:bg-seafoam/60 hover:text-ink"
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

        <div className="flex-1 overflow-y-auto p-5">
          {loading && items.length === 0 ? (
            <p className="text-sm text-variant">Loading cart…</p>
          ) : items.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-12 text-center">
              <p className="text-sm text-variant">Your cart is empty.</p>
              <Link
                href="/products"
                onClick={closeCartDrawer}
                className="rounded-input bg-primary px-4 py-2 text-xs font-semibold text-surface"
              >
                Browse products
              </Link>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex gap-3 rounded-card border border-outline-variant/70 bg-background/40 p-3"
                >
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-input bg-seafoam/40">
                    <Image
                      src={item.image}
                      alt={item.imageAlt}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div>
                      <p className="truncate text-sm font-semibold text-ink">
                        {item.title}
                      </p>
                      <p className="truncate text-xs text-variant">
                        {item.variant}
                      </p>
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-input border border-outline-variant bg-surface">
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          onClick={() => updateQty(item.id, item.qty - 1)}
                          className="px-2 py-0.5 text-xs font-semibold text-ink hover:text-primary"
                        >
                          −
                        </button>
                        <span className="px-2 font-mono text-xs text-ink">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          onClick={() => updateQty(item.id, item.qty + 1)}
                          className="px-2 py-0.5 text-xs font-semibold text-ink hover:text-primary"
                        >
                          +
                        </button>
                      </div>
                      <span className="font-mono text-xs font-semibold tabular-nums text-ink">
                        {formatPrice(item.lineTotalInr)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="flex flex-col gap-3 border-t border-outline-variant p-5">
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-variant">Estimated Total</span>
              <span className="font-display text-2xl font-semibold tabular-nums text-ink">
                {formatPrice(totalInr)}
              </span>
            </div>
            <Link
              href="/cart"
              onClick={closeCartDrawer}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-surface transition-colors hover:bg-primary-container"
            >
              <span>Open Cart &amp; Checkout</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
