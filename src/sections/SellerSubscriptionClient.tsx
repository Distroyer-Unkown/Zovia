"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { useCurrency } from "@/lib/currency";
import { cn } from "@/lib/cn";
import { useToast } from "@/components/Toast";
import { Check } from "@/components/icons";

interface Plan {
  id: string;
  name: string;
  priceInr: number;
  description: string;
  features: string[];
  cta: string;
  featured?: boolean;
  badge?: string;
}

const PLANS: Plan[] = [
  {
    id: "starter",
    name: "Starter",
    priceInr: 0,
    description: "For independent makers testing their first catalog.",
    features: [
      "Up to 25 active product listings",
      "7% marketplace commission",
      "INR & USD settlement",
    ],
    cta: "Start Selling Free",
  },
  {
    id: "pro",
    name: "Growth Pro",
    priceInr: 1499,
    description: "For growing D2C brands selling across borders.",
    features: [
      "Unlimited product listings",
      "3.5% reduced commission",
      "INR, USD & GBP instant payouts",
      "Verified Seller trust badge",
    ],
    cta: "Start Selling with Pro",
    featured: true,
    badge: "Most Popular",
  },
  {
    id: "enterprise",
    name: "Global Enterprise",
    priceInr: 4999,
    description: "For high-volume retailers needing API & warehouse sync.",
    features: [
      "1.8% enterprise commission",
      "Dedicated account manager",
      "Bulk ERP & inventory API",
    ],
    cta: "Start Selling",
  },
];

export function SellerSubscriptionClient() {
  const router = useRouter();
  const { toast } = useToast();
  const { formatPrice } = useCurrency();

  return (
    <div className="flex min-h-screen flex-col">
      {/* Focused Seller Header */}
      <header className="sticky top-0 z-40 border-b border-outline-variant bg-surface">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 lg:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <svg
              className="h-8 w-8 text-primary"
              viewBox="0 0 32 32"
              fill="none"
              aria-hidden="true"
            >
              <rect width="32" height="32" rx="8" fill="currentColor" />
              <path
                d="M9 10H23L11 22H23"
                stroke="#FFFFFF"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="font-display text-xl text-ink">
              Zovia Sellers
            </span>
          </Link>

          <div className="flex items-center gap-4">
            <Link
              href="/sell/dashboard"
              className="text-sm font-medium text-ink transition-colors hover:text-primary"
            >
              Seller Dashboard
            </Link>
            <Link
              href="/auth"
              className="rounded-input bg-primary px-4 py-2 text-xs font-semibold text-surface transition-colors hover:bg-primary-container"
            >
              Start Selling
            </Link>
          </div>
        </div>
      </header>

      <main
        id="main"
        className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-12 px-4 py-12 lg:px-6"
      >
        {/* Hero Intro */}
        <div className="mx-auto flex max-w-2xl flex-col gap-3 text-center">
          <span className="mx-auto rounded-pill bg-primary-tint px-3.5 py-1 text-xs font-semibold text-primary">
            Sell in India, US &amp; UK
          </span>
          <h1 className="font-display text-4xl leading-tight text-ink text-balance lg:text-5xl">
            Scale your brand on Zovia
          </h1>
          <p className="text-base leading-relaxed text-variant">
            Reach millions of cross-border shoppers with automated currency
            conversion, Razorpay payouts, and built-in logistics.
          </p>
        </div>

        {/* Plans Grid */}
        <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-3">
          {PLANS.map((plan) => (
            <article
              key={plan.id}
              className={cn(
                "flex flex-col justify-between gap-6 rounded-card bg-surface p-6",
                plan.featured
                  ? "border-2 border-primary shadow-lift"
                  : "border border-outline-variant shadow-base",
              )}
            >
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-2xl text-ink">
                    {plan.name}
                  </h2>
                  {plan.badge && (
                    <span className="rounded-pill bg-primary-tint px-2.5 py-1 text-xs font-semibold text-on-primary-tint">
                      {plan.badge}
                    </span>
                  )}
                </div>

                <div className="flex items-baseline gap-1.5">
                  <span
                    className={cn(
                      "font-display text-4xl font-semibold tabular-nums",
                      plan.featured ? "text-primary" : "text-ink",
                    )}
                  >
                    {formatPrice(plan.priceInr)}
                  </span>
                  <span className="text-sm text-variant">/ month</span>
                </div>

                <p className="text-sm text-variant">{plan.description}</p>

                <ul className="flex flex-col gap-2.5 text-sm text-ink">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-center gap-2">
                      <Check className="h-4 w-4 shrink-0 text-success" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={async () => {
                  if (plan.priceInr > 0) {
                    toast(`Proceeding to Razorpay for ${plan.name} plan`);
                    router.push(
                      `/payment?type=seller_plan&planId=${encodeURIComponent(plan.id)}`,
                    );
                    return;
                  }
                  try {
                    await apiFetch("/api/seller/subscription", {
                      method: "POST",
                      body: JSON.stringify({ planId: plan.id }),
                    });
                    toast(`${plan.name} plan activated`);
                    router.push("/sell/dashboard");
                  } catch (err) {
                    toast(
                      err instanceof Error
                        ? err.message
                        : "Could not update subscription.",
                    );
                  }
                }}
                className={cn(
                  "w-full rounded-input py-3 text-center text-sm font-semibold transition-colors",
                  plan.featured
                    ? "bg-primary text-surface shadow-base hover:bg-primary-container"
                    : "border border-outline-variant text-ink hover:border-primary",
                )}
              >
                {plan.cta}
              </button>
            </article>
          ))}
        </div>
      </main>

      {/* Focused Footer */}
      <footer className="mt-auto bg-ink py-5 text-center text-xs text-white/75">
        <span>
          Zovia · Discover more. Shop smarter. ·{" "}
          <Link href="/" className="underline hover:text-white">
            Seller Help
          </Link>
        </span>
      </footer>
    </div>
  );
}
