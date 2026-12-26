"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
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
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const showCoupons = () =>
    onOpenCoupons ? onOpenCoupons() : toast("2 active coupons — codes land with your next drop.");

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
        className="flex cursor-pointer flex-col items-center gap-2 rounded-l-lg border border-r-0 border-primary bg-primary px-2 py-4 text-surface shadow-lift transition-colors duration-200 group-hover:bg-primary-container"
      >
        <ChevronLeft
          className={cn(
            "h-[18px] w-[18px] transition-transform duration-300 ease-[var(--ease-surface)]",
            "group-hover:rotate-180 group-focus-within:rotate-180",
            open && "rotate-180",
          )}
        />
        <Shield className="h-[18px] w-[18px]" />
        <span className="font-mono text-[10px] tracking-wider uppercase">Perks</span>
      </button>

      <div
        className={cn(
          "overflow-hidden rounded-l-xl border border-r-0 border-outline-variant bg-surface shadow-lift transition-all duration-300 ease-[var(--ease-surface)]",
          "w-0 opacity-0",
          "group-hover:w-80 group-hover:opacity-100",
          "group-has-[:focus-visible]:w-80 group-has-[:focus-visible]:opacity-100",
          open && "w-80 opacity-100",
        )}
      >
        <div className="w-80 max-w-[calc(100vw-3rem)] p-6">
          <div className="flex items-center justify-between border-b border-outline-variant pb-2">
            <span className="font-mono text-[11px] tracking-wider text-primary uppercase">
              Marketplace Dispatch
            </span>
            <Shield className="h-5 w-5 text-primary" />
          </div>

          <div className="mt-4 flex flex-col gap-4">
            <div className="flex flex-col gap-2 rounded-card border border-outline-variant bg-seafoam p-4">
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

            <div className="flex flex-col gap-3">
              <span className="font-mono text-[11px] tracking-wider text-variant uppercase">
                Zovia Guarantees
              </span>
              {GUARANTEES.map(({ icon: Icon, title, body }) => (
                <div key={title} className="flex items-start gap-2">
                  <Icon className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                  <div className="min-w-0">
                    <h4 className="text-[15px] font-semibold text-ink">{title}</h4>
                    <p className="text-sm text-variant">{body}</p>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={showCoupons}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-input bg-primary px-4 py-2 text-sm font-semibold text-surface transition-colors duration-150 hover:bg-primary-container active:scale-[0.98]"
            >
              <Offer className="h-[18px] w-[18px]" />
              View Active Coupons (2)
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
