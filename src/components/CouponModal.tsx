"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { useQuickView } from "@/lib/quickview";
import { useToast } from "./Toast";
import { ArrowRight, Offer } from "./icons";

interface SellerCouponItem {
  id: string;
  code: string;
  discountPercent: number;
  description: string;
}

const PLATFORM_COUPONS = [
  {
    code: "SAVE20",
    badge: "20% OFF",
    title: "20% off tech & studio essentials",
    subtitle: "Min. spend ₹4,000 / $50 / £40",
    tone: "primary" as const,
  },
  {
    code: "FREESHIP",
    badge: "EXPRESS",
    title: "Complimentary express air shipping",
    subtitle: "Orders over ₹2,999 / $45 / £35",
    tone: "success" as const,
  },
];

export function CouponModal() {
  const { couponModalOpen, closeCouponModal } = useQuickView();
  const { toast } = useToast();
  const [sellerCoupons, setSellerCoupons] = useState<SellerCouponItem[]>([]);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  useEffect(() => {
    if (!couponModalOpen) return;
    apiFetch<{ coupons: SellerCouponItem[] }>("/api/seller/coupons")
      .then((res) => {
        if (Array.isArray(res.coupons)) {
          setSellerCoupons(res.coupons);
        }
      })
      .catch(() => {});

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCouponModal();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [couponModalOpen, closeCouponModal]);

  if (!couponModalOpen) return null;

  function handleCopy(code: string) {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopiedCode(code);
    toast(`Coupon ${code} copied`);
    window.setTimeout(() => setCopiedCode(null), 1800);
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Active Marketplace Coupons"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={closeCouponModal}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex w-full max-w-lg flex-col overflow-hidden rounded-card border border-outline-variant bg-surface shadow-lift"
      >
        <div className="flex items-center justify-between border-b border-outline-variant px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-tint text-primary">
              <Offer className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-xl text-ink">
                Active Marketplace Coupons
              </h2>
              <p className="text-xs text-variant">
                Apply at checkout in INR, USD, or GBP
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close coupons modal"
            onClick={closeCouponModal}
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

        <div className="flex max-h-[60vh] flex-col gap-3 overflow-y-auto p-6">
          {PLATFORM_COUPONS.map((c) => (
            <div
              key={c.code}
              className={
                c.tone === "primary"
                  ? "flex items-center justify-between gap-4 rounded-card border border-outline-variant bg-primary-tint/70 p-4"
                  : "flex items-center justify-between gap-4 rounded-card border border-outline-variant bg-success-container/70 p-4"
              }
            >
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm font-semibold text-ink">
                    {c.code}
                  </span>
                  <span className="rounded-full bg-surface px-2 py-0.5 text-[10px] font-semibold text-primary">
                    {c.badge}
                  </span>
                </div>
                <p className="text-xs font-medium text-ink">{c.title}</p>
                <p className="text-[11px] text-variant">{c.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(c.code)}
                className="shrink-0 rounded-full border border-outline-variant bg-surface px-3.5 py-1.5 text-xs font-semibold text-primary transition-colors hover:border-primary"
              >
                {copiedCode === c.code ? "Copied!" : "Copy"}
              </button>
            </div>
          ))}

          {sellerCoupons.map((sc) => (
            <div
              key={sc.id}
              className="flex items-center justify-between gap-4 rounded-card border border-outline-variant bg-background/60 p-4"
            >
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm font-semibold text-ink">
                    {sc.code}
                  </span>
                  <span className="rounded-full bg-primary-tint px-2 py-0.5 text-[10px] font-semibold text-on-primary-tint">
                    {sc.discountPercent}% OFF
                  </span>
                </div>
                <p className="text-xs text-variant">{sc.description}</p>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(sc.code)}
                className="shrink-0 rounded-full border border-outline-variant bg-surface px-3.5 py-1.5 text-xs font-semibold text-primary transition-colors hover:border-primary"
              >
                {copiedCode === sc.code ? "Copied!" : "Copy"}
              </button>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between border-t border-outline-variant bg-background/50 px-6 py-3.5">
          <Link
            href="/cart"
            onClick={closeCouponModal}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
          >
            <span>Apply in Shopping Cart</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            onClick={closeCouponModal}
            className="rounded-full border border-outline-variant bg-surface px-4 py-1.5 text-xs font-semibold text-ink hover:border-primary"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
