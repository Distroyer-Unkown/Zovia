"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { apiFetch, emitZoviaSync } from "@/lib/api";
import { useCurrency } from "@/lib/currency";
import { cn } from "@/lib/cn";
import { useToast } from "./Toast";
import { Cart } from "./icons";

interface CartItemResponse {
  id: string;
  productId: string;
  variant?: string;
  qty: number;
}

interface CartResponse {
  items: CartItemResponse[];
}

interface CartStepperButtonProps {
  productId: string;
  title: string;
  priceInr: number;
  variant?: string;
  compact?: boolean;
  className?: string;
  /** Optional override (e.g. compare/demo callbacks) */
  onCustomAdd?: () => void;
}

const SPRING_CAPSULE = {
  type: "spring" as const,
  stiffness: 460,
  damping: 30,
  mass: 0.75,
};

const SPRING_KICK = {
  type: "spring" as const,
  stiffness: 560,
  damping: 22,
  mass: 0.55,
};

/**
 * 120fps 3-chamber Cart Stepper inspired by tactile capsule micro-interactions,
 * styled with Zovia's matte-satin theme tokens (no glass blur).
 *
 * States:
 *  - qty === 0: Pill "Add to cart" button
 *  - justAdded flash (~650ms on 0 -> 1): "✓ N in bag" confirmation pill
 *  - qty >= 1: 3-chamber capsule [ − | qty · price | + ] with directional kick
 */
export function CartStepperButton({
  productId,
  title,
  priceInr,
  variant,
  compact = false,
  className,
  onCustomAdd,
}: CartStepperButtonProps) {
  const { formatPrice } = useCurrency();
  const { toast } = useToast();

  const [qty, setQty] = useState(0);
  const [itemId, setItemId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [showBagConfirm, setShowBagConfirm] = useState(false);
  const [kickDir, setKickDir] = useState<0 | 1 | -1>(0);
  const [deltaPop, setDeltaPop] = useState<{ key: number; dir: 1 | -1 } | null>(
    null,
  );

  const confirmTimerRef = useRef<number | null>(null);
  const kickTimerRef = useRef<number | null>(null);
  const deltaTimerRef = useRef<number | null>(null);
  const popCounterRef = useRef(0);

  useEffect(() => {
    return () => {
      if (confirmTimerRef.current) window.clearTimeout(confirmTimerRef.current);
      if (kickTimerRef.current) window.clearTimeout(kickTimerRef.current);
      if (deltaTimerRef.current) window.clearTimeout(deltaTimerRef.current);
    };
  }, []);

  function triggerKick(dir: 1 | -1) {
    setKickDir(dir);
    if (kickTimerRef.current) window.clearTimeout(kickTimerRef.current);
    kickTimerRef.current = window.setTimeout(() => setKickDir(0), 140);

    popCounterRef.current += 1;
    setDeltaPop({ key: popCounterRef.current, dir });
    if (deltaTimerRef.current) window.clearTimeout(deltaTimerRef.current);
    deltaTimerRef.current = window.setTimeout(() => setDeltaPop(null), 520);
  }

  function findMatchingItem(items: CartItemResponse[]) {
    return (
      items.find(
        (it) =>
          it.productId === productId && (!variant || it.variant === variant),
      ) ?? items.find((it) => it.productId === productId)
    );
  }

  async function handleInitialAdd() {
    if (onCustomAdd) {
      onCustomAdd();
      setShowBagConfirm(true);
      if (confirmTimerRef.current) window.clearTimeout(confirmTimerRef.current);
      confirmTimerRef.current = window.setTimeout(
        () => setShowBagConfirm(false),
        900,
      );
      return;
    }

    if (busy) return;
    setBusy(true);
    try {
      const res = await apiFetch<CartResponse>("/api/cart", {
        method: "POST",
        body: JSON.stringify({
          productId,
          ...(variant ? { variant } : {}),
          qty: 1,
        }),
      });
      const matched = findMatchingItem(res.items ?? []);
      const nextQty = matched?.qty ?? 1;
      setItemId(matched?.id ?? null);
      setQty(nextQty);
      emitZoviaSync();
      toast(
        variant ? `${title} (${variant}) added to cart` : `${title} added to cart`,
      );

      setShowBagConfirm(true);
      if (confirmTimerRef.current) window.clearTimeout(confirmTimerRef.current);
      confirmTimerRef.current = window.setTimeout(() => {
        setShowBagConfirm(false);
      }, 650);
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not add item to cart");
    } finally {
      setBusy(false);
    }
  }

  async function handleStep(dir: 1 | -1) {
    if (busy) return;
    const prevQty = qty;
    const nextQty = Math.max(0, prevQty + dir);

    // Optimistic 120fps feedback
    setQty(nextQty);
    triggerKick(dir);
    setBusy(true);

    try {
      let res: CartResponse;
      if (itemId) {
        res = await apiFetch<CartResponse>("/api/cart", {
          method: "PATCH",
          body: JSON.stringify({ itemId, qty: nextQty }),
        });
      } else if (dir > 0) {
        res = await apiFetch<CartResponse>("/api/cart", {
          method: "POST",
          body: JSON.stringify({
            productId,
            ...(variant ? { variant } : {}),
            qty: 1,
          }),
        });
      } else {
        setBusy(false);
        return;
      }

      const matched = findMatchingItem(res.items ?? []);
      setItemId(matched?.id ?? null);
      setQty(matched?.qty ?? 0);
      emitZoviaSync();

      if (nextQty === 0) {
        toast(`${title} removed from cart`);
      }
    } catch (err) {
      setQty(prevQty);
      toast(err instanceof Error ? err.message : "Could not update cart");
    } finally {
      setBusy(false);
    }
  }

  const totalLineInr = priceInr * Math.max(1, qty);
  const heightClass = compact ? "h-9" : "h-12";

  return (
    <div className={cn("relative select-none", className)}>
      {/* Floating +1 / -1 feedback */}
      <AnimatePresence>
        {deltaPop && (
          <motion.span
            key={deltaPop.key}
            initial={{ opacity: 0, y: 4, scale: 0.85 }}
            animate={{ opacity: 1, y: -18, scale: 1 }}
            exit={{ opacity: 0, y: -28, scale: 0.9 }}
            transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
              "pointer-events-none absolute -top-2 z-20 font-mono text-xs font-bold tabular-nums",
              deltaPop.dir > 0 ? "right-4 text-primary" : "left-4 text-variant",
            )}
          >
            {deltaPop.dir > 0 ? "+1" : "−1"}
          </motion.span>
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait" initial={false}>
        {showBagConfirm ? (
          <motion.div
            key="confirm"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={SPRING_CAPSULE}
            className={cn(
              "flex w-full items-center justify-center gap-1.5 rounded-full bg-primary font-semibold text-surface shadow-base will-change-transform",
              heightClass,
              compact ? "px-3 text-xs" : "px-6 text-sm",
            )}
          >
            <svg
              viewBox="0 0 24 24"
              className={compact ? "h-3.5 w-3.5" : "h-4 w-4"}
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M20 6 9 17l-5-5" />
            </svg>
            <span>{qty > 0 ? `${qty} in bag` : "Added to bag"}</span>
          </motion.div>
        ) : qty > 0 ? (
          <motion.div
            key="stepper"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{
              opacity: 1,
              scale: 1,
              x: kickDir * (compact ? 4 : 6),
            }}
            exit={{ opacity: 0, scale: 0.94 }}
            transition={kickDir !== 0 ? SPRING_KICK : SPRING_CAPSULE}
            className={cn(
              "flex w-full items-center overflow-hidden rounded-full border border-outline-variant bg-surface text-ink shadow-base will-change-transform",
              heightClass,
            )}
          >
            {/* Left chamber: decrement */}
            <motion.button
              type="button"
              disabled={busy}
              onClick={() => handleStep(-1)}
              whileTap={{ scale: 0.88 }}
              aria-label={`Decrease quantity of ${title}`}
              className={cn(
                "flex h-full shrink-0 items-center justify-center border-r border-outline-variant text-variant transition-colors hover:bg-surface-alt hover:text-ink disabled:opacity-50",
                compact ? "w-8 sm:w-9" : "w-12",
              )}
            >
              <svg
                viewBox="0 0 24 24"
                className={compact ? "h-3.5 w-3.5" : "h-4 w-4"}
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M5 12h14" />
              </svg>
            </motion.button>

            {/* Center chamber: qty · price */}
            <div className="flex min-w-0 flex-1 items-center justify-center gap-1 px-1.5 font-mono tabular-nums">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={qty}
                  initial={{
                    opacity: 0,
                    y: kickDir >= 0 ? 10 : -10,
                  }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{
                    opacity: 0,
                    y: kickDir >= 0 ? -10 : 10,
                  }}
                  transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                  className={cn(
                    "font-bold text-ink",
                    compact ? "text-[11px] sm:text-xs" : "text-sm",
                  )}
                >
                  {qty}
                </motion.span>
              </AnimatePresence>
              <span
                className={cn(
                  "text-variant",
                  compact ? "text-[10px]" : "text-xs",
                )}
                aria-hidden="true"
              >
                ·
              </span>
              <span
                className={cn(
                  "truncate font-semibold text-ink",
                  compact ? "text-[11px] sm:text-xs" : "text-sm",
                )}
              >
                {formatPrice(totalLineInr)}
              </span>
            </div>

            {/* Right chamber: increment */}
            <motion.button
              type="button"
              disabled={busy}
              onClick={() => handleStep(1)}
              whileTap={{ scale: 0.88 }}
              aria-label={`Increase quantity of ${title}`}
              className={cn(
                "flex h-full shrink-0 items-center justify-center border-l border-outline-variant bg-primary-tint/50 text-primary transition-colors hover:bg-primary hover:text-surface disabled:opacity-50",
                compact ? "w-8 sm:w-9" : "w-12",
              )}
            >
              <span
                className={cn(
                  "inline-flex items-center justify-center rounded-full border border-current",
                  compact ? "h-5 w-5" : "h-6 w-6",
                )}
              >
                <svg
                  viewBox="0 0 24 24"
                  className={compact ? "h-3 w-3" : "h-3.5 w-3.5"}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <path d="M12 5v14M5 12h14" />
                </svg>
              </span>
            </motion.button>
          </motion.div>
        ) : (
          <motion.button
            key="idle"
            type="button"
            disabled={busy}
            onClick={handleInitialAdd}
            whileTap={{ scale: 0.97 }}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={SPRING_CAPSULE}
            className={cn(
              "inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-primary font-semibold text-surface shadow-base transition-colors hover:bg-primary-container disabled:opacity-60 will-change-transform",
              heightClass,
              compact
                ? "px-2.5 text-[11px] sm:gap-2 sm:px-3 sm:text-xs"
                : "gap-2 px-6 text-sm",
            )}
          >
            <Cart className={compact ? "h-3.5 w-3.5 sm:h-4 sm:w-4" : "h-4.5 w-4.5"} />
            <span>{busy ? "Adding…" : "Add to cart"}</span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
