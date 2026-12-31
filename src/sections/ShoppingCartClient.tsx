"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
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

const HOLD_DURATION_MS = 3000;

const HOLD_MESSAGES = [
  "Forgot anything?",
  "Locking your order…",
  "Almost there…",
] as const;

function HoldToCheckoutButton({ onComplete }: { onComplete: () => void }) {
  const [holding, setHolding] = useState(false);
  const [progress, setProgress] = useState(0);
  const [wavePhase, setWavePhase] = useState(0);
  const [completed, setCompleted] = useState(false);
  const rafRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const completedRef = useRef(false);

  function cancelHold() {
    if (completedRef.current) return;
    setHolding(false);
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setProgress(0);
    setWavePhase(0);
  }

  function startHold() {
    if (completedRef.current || holding) return;
    setHolding(true);
    startTimeRef.current = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTimeRef.current;
      const next = Math.min(1, elapsed / HOLD_DURATION_MS);
      setProgress(next);
      setWavePhase(elapsed * 0.012);

      if (next >= 1) {
        completedRef.current = true;
        setCompleted(true);
        setHolding(false);
        rafRef.current = null;
        onComplete();
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  }

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const stageIndex = Math.min(
    HOLD_MESSAGES.length - 1,
    Math.floor(progress * HOLD_MESSAGES.length),
  );

  const labelText = completed
    ? "Opening checkout…"
    : holding
      ? HOLD_MESSAGES[stageIndex]
      : "Hold 3s to checkout";

  const waveOffsetA = Math.sin(wavePhase) * 6;
  const waveOffsetB = Math.cos(wavePhase * 1.35) * 7;

  return (
    <button
      type="button"
      onPointerDown={(e) => {
        if (e.button !== 0 && e.pointerType === "mouse") return;
        e.currentTarget.setPointerCapture?.(e.pointerId);
        startHold();
      }}
      onPointerUp={cancelHold}
      onPointerCancel={cancelHold}
      onPointerLeave={cancelHold}
      onKeyDown={(e) => {
        if ((e.key === " " || e.key === "Enter") && !e.repeat) {
          e.preventDefault();
          startHold();
        }
      }}
      onKeyUp={(e) => {
        if (e.key === " " || e.key === "Enter") {
          cancelHold();
        }
      }}
      aria-label="Hold for 3 seconds to proceed to checkout"
      className={cn(
        "relative inline-flex w-full select-none touch-none items-center justify-center overflow-hidden rounded-full border-2 border-primary bg-primary-tint/35 px-6 py-3.5 text-sm font-semibold shadow-base transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50",
        holding && !completed
          ? "scale-[0.985] shadow-[0_0_24px_rgba(14,116,144,0.28)]"
          : "hover:bg-primary-tint/55",
      )}
    >
      {/* Back fluid wave layer for depth */}
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-y-0 left-0 bg-primary/45",
          !holding && !completed && "transition-[width] duration-300 ease-out",
        )}
        style={{ width: `${Math.min(100, progress * 100 + (progress > 0 && progress < 1 ? 2.5 : 0))}%` }}
      >
        {progress > 0 && progress < 1 && (
          <svg
            viewBox="0 0 28 100"
            preserveAspectRatio="none"
            className="absolute -right-4 top-0 h-full w-6 text-primary/45"
          >
            <path
              d={`M0,0 Q${14 + waveOffsetB},25 ${6 - waveOffsetB * 0.4},50 T0,100 L0,100 L0,0 Z`}
              fill="currentColor"
            />
          </svg>
        )}
      </span>

      {/* Primary fluid fill layer with animated liquid wave crest */}
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-y-0 left-0 bg-gradient-to-r from-primary-container via-primary to-primary",
          !holding && !completed && "transition-[width] duration-300 ease-out",
        )}
        style={{ width: `${progress * 100}%` }}
      >
        {/* Subtle top liquid sheen */}
        <span className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/15 to-transparent" />
        {progress > 0 && progress < 1 && (
          <svg
            viewBox="0 0 28 100"
            preserveAspectRatio="none"
            className="absolute -right-4 top-0 h-full w-6 text-primary"
          >
            <path
              d={`M0,0 Q${15 + waveOffsetA},25 ${7 + waveOffsetA * 0.5},50 T0,100 L0,100 L0,0 Z`}
              fill="currentColor"
            />
          </svg>
        )}
      </span>

      {/* Base primary text */}
      <span className="relative z-10 inline-flex items-center gap-2 whitespace-nowrap text-primary">
        <span>{labelText}</span>
        <ArrowRight className="h-4 w-4 shrink-0" />
      </span>

      {/* White text revealed inside the filled fluid */}
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0 z-20 inline-flex items-center justify-center gap-2 whitespace-nowrap text-surface",
          !holding && !completed && "transition-[clip-path] duration-300 ease-out",
        )}
        style={{
          clipPath: `inset(0 ${Math.max(0, 100 - progress * 100)}% 0 0)`,
        }}
      >
        <span>{labelText}</span>
        <ArrowRight className="h-4 w-4 shrink-0" />
      </span>
    </button>
  );
}

export function ShoppingCartClient() {
  const router = useRouter();
  const { toast } = useToast();
  const { formatPrice } = useCurrency();

  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [previewEmpty, setPreviewEmpty] = useState(false);
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [serverTotals, setServerTotals] = useState<{
    discountInr: number;
    gstInr: number;
    totalInr: number;
  } | null>(null);

  function applyServerTotals(data: {
    couponCode?: string | null;
    discountInr?: number;
    gstInr?: number;
    totalInr?: number;
  }) {
    setAppliedCoupon(data.couponCode ?? null);
    if (
      typeof data.discountInr === "number" &&
      typeof data.gstInr === "number" &&
      typeof data.totalInr === "number"
    ) {
      setServerTotals({
        discountInr: data.discountInr,
        gstInr: data.gstInr,
        totalInr: data.totalInr,
      });
    } else {
      setServerTotals(null);
    }
  }

  useEffect(() => {
    apiFetch<{
      items: CartItem[];
      couponCode: string | null;
      discountInr?: number;
      gstInr?: number;
      totalInr?: number;
    }>("/api/cart")
      .then((data) => {
        if (Array.isArray(data.items)) {
          setItems(data.items);
          setCouponInput(data.couponCode ?? "");
          applyServerTotals(data);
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
    if (serverTotals) return serverTotals.discountInr;
    if (appliedCoupon === "SAVE20") {
      return Math.round(subtotalInr * 0.2);
    }
    return 0;
  }, [serverTotals, appliedCoupon, subtotalInr]);

  const taxableInr = Math.max(0, subtotalInr - discountInr);
  const gstInr = serverTotals ? serverTotals.gstInr : Math.round(taxableInr * 0.18);
  const totalInr = serverTotals ? serverTotals.totalInr : taxableInr + gstInr;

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
    setServerTotals(null);
    try {
      const res = await apiFetch<{
        items: CartItem[];
        couponCode: string | null;
        discountInr?: number;
        gstInr?: number;
        totalInr?: number;
      }>("/api/cart", {
        method: "PATCH",
        body: JSON.stringify({ itemId: id, qty: nextQty }),
      });
      setItems(res.items);
      applyServerTotals(res);
      emitZoviaSync();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not update quantity");
    }
  }

  async function removeItem(item: CartItem) {
    setItems((prev) => prev.filter((i) => i.id !== item.id));
    setServerTotals(null);
    toast(`Removed ${item.title} from cart`);
    try {
      const res = await apiFetch<{
        items: CartItem[];
        couponCode: string | null;
        discountInr?: number;
        gstInr?: number;
        totalInr?: number;
      }>(`/api/cart?itemId=${encodeURIComponent(item.id)}`, { method: "DELETE" });
      setItems(res.items);
      applyServerTotals(res);
      emitZoviaSync();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not remove item");
    }
  }

  async function handleApplyCoupon() {
    const code = couponInput.trim().toUpperCase();
    if (!code) {
      setAppliedCoupon(null);
      setServerTotals(null);
      toast("Coupon cleared");
      void apiFetch<{
        couponCode?: string | null;
        discountInr?: number;
        gstInr?: number;
        totalInr?: number;
      }>("/api/cart/coupon", {
        method: "POST",
        body: JSON.stringify({ code: null }),
      })
        .then((res) => applyServerTotals(res))
        .catch(() => {});
      return;
    }
    try {
      const res = await apiFetch<{
        applied: boolean;
        description: string | null;
        couponCode: string | null;
        discountInr: number;
        gstInr: number;
        totalInr: number;
      }>("/api/cart/coupon", {
        method: "POST",
        body: JSON.stringify({ code }),
      });
      applyServerTotals(res);
      setCouponInput(res.couponCode ?? code);
      emitZoviaSync();
      toast(
        res.discountInr > 0
          ? `Coupon ${code} applied — saved ${formatPrice(res.discountInr)}`
          : `Coupon ${code} applied`,
      );
    } catch (err) {
      toast(
        err instanceof Error
          ? err.message
          : `Code "${code}" not recognized — try SAVE20, FREESHIP, or a seller coupon`,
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
                className="flex items-center gap-3 rounded-card border border-outline-variant bg-surface p-3 shadow-base sm:gap-4 sm:p-4"
              >
                <Link
                  href={`/products/${item.productId}`}
                  className="relative h-16 w-16 shrink-0 overflow-hidden rounded-input bg-seafoam/40 sm:h-20 sm:w-20"
                >
                  <Image
                    src={item.image}
                    alt={item.imageAlt}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </Link>

                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <Link
                        href={`/products/${item.productId}`}
                        className="block truncate font-display text-base leading-snug text-ink transition-colors hover:text-primary sm:text-lg"
                      >
                        {item.title}
                      </Link>
                      <p className="truncate text-[11px] text-variant sm:text-xs">
                        {item.seller ? `${item.seller} · ` : ""}
                        {item.variant}
                      </p>
                    </div>
                    <Price
                      inr={item.unitPriceInr * item.qty}
                      className="shrink-0 text-right text-sm font-semibold sm:text-base"
                    />
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <div className="inline-flex h-7 items-center rounded-full border border-outline-variant bg-background">
                      <button
                        type="button"
                        onClick={() => updateQty(item.id, -1)}
                        aria-label={`Decrease quantity of ${item.title}`}
                        className="flex h-full w-7 items-center justify-center text-xs text-ink transition-colors hover:bg-seafoam/60"
                      >
                        −
                      </button>
                      <span className="w-6 text-center font-mono text-xs tabular-nums text-ink">
                        {item.qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQty(item.id, 1)}
                        aria-label={`Increase quantity of ${item.title}`}
                        className="flex h-full w-7 items-center justify-center text-xs text-ink transition-colors hover:bg-seafoam/60"
                      >
                        +
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(item)}
                      className="text-[11px] font-medium text-variant underline-offset-2 hover:text-error hover:underline sm:text-xs"
                    >
                      Remove
                    </button>
                  </div>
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

            <HoldToCheckoutButton onComplete={() => router.push("/checkout")} />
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
