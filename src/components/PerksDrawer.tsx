"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { useQuickView } from "@/lib/quickview";
import { useToast } from "./Toast";
import { ChevronLeft, Exchange, Offer, Returns, Shield } from "./icons";

interface PerksDrawerProps {
  /** Opens the coupon ledger when the app has one mounted. */
  onOpenCoupons?: () => void;
  className?: string;
}

const GUARANTEES = [
  {
    icon: Shield,
    title: "Buyer Protection",
    body: "Razorpay UPI, cards & escrow",
  },
  {
    icon: Exchange,
    title: "Multi-Currency",
    body: "Live INR, USD & GBP pricing",
  },
  {
    icon: Returns,
    title: "14-Day Returns",
    body: "Doorstep pickup & fast refunds",
  },
];

/**
 * Right-edge perks tab. Reveals on hover or keyboard focus, and stays pinned
 * open on tap — hover-only would strand the content on touch devices.
 */
export function PerksDrawer({ onOpenCoupons, className }: PerksDrawerProps) {
  const { toast } = useToast();
  const { openCouponModal } = useQuickView();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const showCoupons = () => {
    setOpen(false);
    if (onOpenCoupons) {
      onOpenCoupons();
    } else {
      openCouponModal();
    }
  };

  return (
    <aside
      aria-label="Marketplace dispatch"
      className={cn(
        "group fixed right-0 bottom-20 z-40 flex items-center sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2",
        className,
      )}
    >
      <button
        type="button"
        aria-label="Open Zovia perks"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex cursor-pointer flex-col items-center gap-1.5 rounded-l-full border border-r-0 border-primary/40 bg-primary/90 px-2 py-2.5 text-surface shadow-lift backdrop-blur-md transition-colors duration-200 group-hover:bg-primary-container sm:gap-2 sm:rounded-l-lg sm:border-primary sm:px-2 sm:py-4"
      >
        <ChevronLeft
          className={cn(
            "hidden h-[18px] w-[18px] transition-transform duration-300 ease-[var(--ease-surface)] sm:block",
            "group-hover:rotate-180 group-focus-within:rotate-180",
            open && "rotate-180",
          )}
        />
        {/* Unique 4-point sparkle perk icon */}
        <svg
          viewBox="0 0 24 24"
          className="h-4 w-4 sm:h-[18px] sm:w-[18px]"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M12 2.5 14.3 9.7 21.5 12l-7.2 2.3L12 21.5l-2.3-7.2L2.5 12l7.2-2.3L12 2.5Z" />
        </svg>
        <span className="hidden font-mono text-[10px] tracking-wider uppercase sm:inline">
          Perks
        </span>
      </button>

      <div
        className={cn(
          "overflow-hidden rounded-l-xl border border-r-0 border-outline-variant bg-surface shadow-lift transition-all duration-300 ease-[var(--ease-surface)]",
          "w-0 opacity-0",
          "sm:group-hover:w-80 sm:group-hover:opacity-100",
          "sm:group-has-[:focus-visible]:w-80 sm:group-has-[:focus-visible]:opacity-100",
          open && "w-64 opacity-100 sm:w-80",
        )}
      >
        <div className="w-64 max-w-[calc(100vw-3rem)] p-4 sm:w-80 sm:p-6">
          <div className="flex items-center justify-between border-b border-outline-variant pb-2">
            <span className="font-mono text-[10px] tracking-wider text-primary uppercase sm:text-[11px]">
              Zovia Perks
            </span>
            <Shield className="h-4 w-4 text-primary sm:h-5 sm:w-5" />
          </div>

          <div className="mt-3 flex flex-col gap-3 sm:mt-4 sm:gap-4">
            <div className="hidden flex-col gap-2 rounded-card border border-outline-variant bg-seafoam p-4 sm:flex">
              <span className="font-mono text-[11px] tracking-wider text-variant uppercase">
                Verified Maker
              </span>
              <h3 className="text-lg leading-snug font-semibold text-ink">
                SoundCraft Global
              </h3>
              <p className="text-sm text-pretty text-variant">
                Bengaluru acoustic atelier · 99.4% positive rating across 4,800+ global
                orders.
              </p>
              <button
                type="button"
                onClick={() => toast("Opening the SoundCraft Global storefront")}
                className="pt-1 text-left text-sm font-semibold text-primary underline-offset-4 hover:underline"
              >
                Visit storefront →
              </button>
            </div>

            <div className="flex flex-col gap-2.5 sm:gap-3">
              <span className="hidden font-mono text-[11px] tracking-wider text-variant uppercase sm:inline">
                Zovia Guarantees
              </span>
              {GUARANTEES.map(({ icon: Icon, title, body }) => (
                <div key={title} className="flex items-center gap-2 sm:items-start">
                  <Icon className="h-4 w-4 shrink-0 text-primary sm:mt-0.5 sm:h-5 sm:w-5" />
                  <div className="min-w-0">
                    <h4 className="text-xs font-semibold text-ink sm:text-[15px]">
                      {title}
                    </h4>
                    <p className="hidden text-sm text-variant sm:block">{body}</p>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={showCoupons}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-primary px-3 py-2 text-xs font-semibold text-surface transition-colors duration-150 hover:bg-primary-container active:scale-[0.98] sm:px-4 sm:text-sm"
            >
              <Offer className="h-4 w-4 sm:h-[18px] sm:w-[18px]" />
              Coupons (2)
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
