"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { apiFetch, emitZoviaSync } from "@/lib/api";
import { useCurrency } from "@/lib/currency";
import { cn } from "@/lib/cn";
import { Price } from "@/components/Price";
import { useToast } from "@/components/Toast";
import { ArrowRight, Cart, Shipping } from "@/components/icons";

interface CartItem {
  id: string;
  productId: string;
  title: string;
  seller: string;
  location: string;
  variant: string;
  unitPriceInr: number;
  qty: number;
  image: string;
  imageAlt: string;
}

const INITIAL_ITEMS: CartItem[] = [
  {
    id: "ci-1",
    productId: "cat-1",
    title: "SoundCraft ANC Studio Headphones",
    seller: "SoundCraft Global",
    location: "Bengaluru",
    variant: "Color: Deep Navy · Standard Wireless",
    unitPriceInr: 12499,
    qty: 1,
    image: "/images/product-headphones.svg",
    imageAlt: "SoundCraft ANC Studio Headphones",
  },
  {
    id: "ci-2",
    productId: "cat-3",
    title: "Kora Stoneware Vase & Bowl Set",
    seller: "Kora Home Studio",
    location: "Jaipur",
    variant: "Finish: Speckled Sand · Set of 3",
    unitPriceInr: 3450,
    qty: 2,
    image: "/images/spotlight-vessel.svg",
    imageAlt: "Kora Stoneware Vase & Bowl Set",
  },
];

export function ShoppingCartClient() {
  const { toast } = useToast();
  const { formatPrice } = useCurrency();

  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [previewEmpty, setPreviewEmpty] = useState(false);
  const [couponInput, setCouponInput] = useState("SAVE20");
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>("SAVE20");

  useEffect(() => {
    apiFetch<{ items: CartItem[]; couponCode: string | null }>("/api/cart")
      .then((data) => {
        if (Array.isArray(data.items)) {
          setItems(data.items);
          setAppliedCoupon(data.couponCode);
          setCouponInput(data.couponCode ?? "");
        }
      })
      .catch(() => {
        setItems(INITIAL_ITEMS);
      })
      .finally(() => setLoading(false));
  }, []);

  const totalQty = useMemo(
    () => items.reduce((sum, item) => sum + item.qty, 0),
    [items],
  );

  const subtotalInr = useMemo(
    () => items.reduce((sum, item) => sum + item.unitPriceInr * item.qty, 0),
    [items],
  );

  const discountInr = useMemo(() => {
    if (appliedCoupon === "SAVE20") {
      return Math.round(subtotalInr * 0.2);
    }
    return 0;
  }, [appliedCoupon, subtotalInr]);

  const taxableInr = Math.max(0, subtotalInr - discountInr);
  const gstInr = Math.round(taxableInr * 0.18);
  const totalInr = taxableInr + gstInr;

  const isEmpty = previewEmpty || items.length === 0;

  async function updateQty(id: string, delta: number) {
    const target = items.find((i) => i.id === id);
    if (!target) return;
    const nextQty = target.qty + delta;
    setItems((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, qty: nextQty } : item))
        .filter((item) => item.qty > 0),
    );
    try {
      const res = await apiFetch<{ items: CartItem[]; couponCode: string | null }>(
        "/api/cart",
        {
          method: "PATCH",
          body: JSON.stringify({ itemId: id, qty: nextQty }),
        },
      );
      setItems(res.items);
      setAppliedCoupon(res.couponCode);
      emitZoviaSync();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not update quantity");
    }
  }

  async function removeItem(item: CartItem) {
    setItems((prev) => prev.filter((i) => i.id !== item.id));
    toast(`Removed ${item.title} from cart`);
    try {
      const res = await apiFetch<{ items: CartItem[]; couponCode: string | null }>(
        `/api/cart?itemId=${encodeURIComponent(item.id)}`,
        { method: "DELETE" },
      );
      setItems(res.items);
      setAppliedCoupon(res.couponCode);
      emitZoviaSync();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not remove item");
    }
  }

  async function handleApplyCoupon() {
    const code = couponInput.trim().toUpperCase();
    if (!code) {
      setAppliedCoupon(null);
      toast("Coupon cleared");
      void apiFetch("/api/cart/coupon", {
        method: "POST",
        body: JSON.stringify({ code: null }),
      }).catch(() => {});
      return;
    }
    try {
      await apiFetch("/api/cart/coupon", {
        method: "POST",
        body: JSON.stringify({ code }),
      });
      setAppliedCoupon(code);
      setCouponInput(code);
      toast(`Coupon ${code} applied`);
    } catch (err) {
      toast(
        err instanceof Error
          ? err.message
          : `Code "${code}" not recognized — try SAVE20 or FREESHIP`,
      );
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl leading-tight text-ink lg:text-4xl">
          {loading
            ? "Shopping Cart"
            : `Shopping Cart (${isEmpty ? 0 : totalQty} ${totalQty === 1 && !isEmpty ? "item" : "items"})`}
        </h1>

        <div
          role="group"
          aria-label="Cart view state"
          className="flex items-center gap-1 rounded-input border border-outline-variant bg-surface p-1 shadow-base"
        >
          <button
            type="button"
            onClick={() => {
              setPreviewEmpty(false);
              if (items.length === 0) setItems(INITIAL_ITEMS);
            }}
            className={cn(
              "rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
              !isEmpty
                ? "bg-primary text-surface"
                : "text-variant hover:bg-seafoam/60 hover:text-ink",
            )}
          >
            Active Cart
          </button>
          <button
            type="button"
            onClick={() => setPreviewEmpty(true)}
            className={cn(
              "rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
              isEmpty
                ? "bg-primary text-surface"
                : "text-variant hover:bg-seafoam/60 hover:text-ink",
            )}
          >
            Empty State
          </button>
        </div>
      </div>

      {/* Loading Skeleton */}
      {loading && (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="flex flex-col gap-4 lg:col-span-8">
            <div className="shimmer h-28 rounded-card bg-surface" />
            <div className="shimmer h-28 rounded-card bg-surface" />
          </div>
          <div className="shimmer h-72 rounded-card bg-surface lg:col-span-4" />
        </div>
      )}

      {/* Active Cart */}
      {!loading && !isEmpty && (
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          <div className="flex flex-col gap-4 lg:col-span-8">
            {/* Free Shipping Banner */}
            <div className="flex items-center gap-2.5 rounded-card bg-success-container px-4 py-3 text-success">
              <Shipping className="h-5 w-5 shrink-0" />
              <span className="text-sm font-medium">
                You unlocked free express global shipping with code{" "}
                <strong className="font-mono">FREESHIP</strong>!
              </span>
            </div>

            {/* Cart Items */}
            {items.map((item) => (
              <article
                key={item.id}
                className="flex flex-col items-start gap-4 rounded-card border border-outline-variant bg-surface p-4 shadow-base sm:flex-row sm:items-center"
              >
                <Link
                  href={`/products/${item.productId}`}
                  className="relative h-24 w-24 shrink-0 overflow-hidden rounded-input bg-seafoam/40"
                >
                  <Image
                    src={item.image}
                    alt={item.imageAlt}
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                </Link>

                <div className="flex flex-1 flex-col gap-1">
                  <span className="text-xs font-medium text-primary">
                    Sold by {item.seller} · {item.location}
                  </span>
                  <Link
                    href={`/products/${item.productId}`}
                    className="font-display text-lg text-ink transition-colors hover:text-primary"
                  >
                    {item.title}
                  </Link>
                  <p className="text-xs text-variant">{item.variant}</p>
                  <button
                    type="button"
                    onClick={() => removeItem(item)}
                    className="mt-1 self-start text-xs font-medium text-variant underline-offset-2 hover:text-error hover:underline"
                  >
                    Remove
                  </button>
                </div>

                <div className="flex w-full items-center justify-between gap-4 sm:w-auto">
                  <div className="inline-flex items-center rounded-input border border-outline-variant">
                    <button
                      type="button"
                      onClick={() => updateQty(item.id, -1)}
                      aria-label={`Decrease quantity of ${item.title}`}
                      className="flex h-8 w-8 items-center justify-center text-ink transition-colors hover:bg-seafoam/60"
                    >
                      −
                    </button>
                    <span className="w-8 text-center font-mono text-sm tabular-nums text-ink">
                      {item.qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQty(item.id, 1)}
                      aria-label={`Increase quantity of ${item.title}`}
                      className="flex h-8 w-8 items-center justify-center text-ink transition-colors hover:bg-seafoam/60"
                    >
                      +
                    </button>
                  </div>

                  <Price
                    inr={item.unitPriceInr * item.qty}
                    className="min-w-[5.5rem] text-right text-lg font-semibold"
                  />
                </div>
              </article>
            ))}
          </div>

          {/* Order Summary */}
          <aside className="flex flex-col gap-4 rounded-card border border-outline-variant bg-surface p-6 shadow-base lg:col-span-4">
            <h2 className="font-display text-2xl text-ink">Order Summary</h2>

            <div className="flex gap-2">
              <input
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                aria-label="Coupon code"
                placeholder="Coupon code"
                className="flex-1 rounded-input border border-outline-variant bg-surface px-3 py-2 font-mono text-xs uppercase text-ink focus:border-primary focus:outline-none"
              />
              <button
                type="button"
                onClick={handleApplyCoupon}
                className="rounded-input bg-primary-tint px-4 py-2 text-xs font-semibold text-on-primary-tint transition-colors hover:bg-primary/20"
              >
                {appliedCoupon === couponInput.trim().toUpperCase() &&
                appliedCoupon
                  ? "Applied"
                  : "Apply"}
              </button>
            </div>

            <div className="flex flex-col gap-2.5 border-y border-outline-variant py-4 text-sm">
              <div className="flex justify-between">
                <span className="text-variant">
                  Subtotal ({totalQty} {totalQty === 1 ? "item" : "items"})
                </span>
                <span className="font-medium tabular-nums text-ink">
                  {formatPrice(subtotalInr)}
                </span>
              </div>

              {discountInr > 0 && (
                <div className="flex justify-between text-success">
                  <span>Coupon ({appliedCoupon})</span>
                  <span className="font-medium tabular-nums">
                    −{formatPrice(discountInr)}
                  </span>
                </div>
              )}

              <div className="flex justify-between">
                <span className="text-variant">Shipping</span>
                <span className="font-medium text-success">Free</span>
              </div>

              <div className="flex justify-between">
                <span className="text-variant">Estimated GST (18%)</span>
                <span className="tabular-nums text-ink">
                  {formatPrice(gstInr)}
                </span>
              </div>
            </div>

            <div className="flex items-baseline justify-between">
              <span className="text-base font-semibold text-ink">Total</span>
              <span className="font-display text-2xl font-semibold tabular-nums text-ink">
                {formatPrice(totalInr)}
              </span>
            </div>

            <Link
              href="/checkout"
              className="inline-flex w-full items-center justify-center gap-2 rounded-input bg-primary px-6 py-3.5 text-sm font-semibold text-surface shadow-base transition-colors hover:bg-primary-container"
            >
              <span>Proceed to checkout</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </aside>
        </div>
      )}

      {/* Empty Cart State */}
      {!loading && isEmpty && (
        <div className="flex flex-col items-center gap-4 rounded-card border border-outline-variant bg-surface px-6 py-16 text-center shadow-base">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary-tint text-primary">
            <Cart className="h-7 w-7" />
          </div>
          <h2 className="font-display text-2xl text-ink">
            Your Zovia cart is empty
          </h2>
          <p className="max-w-md text-sm leading-relaxed text-variant">
            Explore trending electronics, studio gear, and handcrafted homeware
            from verified global sellers.
          </p>
          <Link
            href="/products"
            className="rounded-input bg-primary px-6 py-3 text-sm font-semibold text-surface transition-colors hover:bg-primary-container"
          >
            Start shopping
          </Link>
        </div>
      )}
    </div>
  );
}
