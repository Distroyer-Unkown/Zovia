"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { apiFetch, emitZoviaSync } from "@/lib/api";
import { useCurrency } from "@/lib/currency";
import { cn } from "@/lib/cn";
import { useToast } from "@/components/Toast";
import { ArrowLeft, Card, Globe, Shield, Upi } from "@/components/icons";

type PayMethod = "upi" | "card" | "wallet" | "netbanking";

const WALLETS = [
  "Amazon Pay",
  "PhonePe Wallet",
  "Paytm Wallet",
  "Mobikwik",
] as const;

const BANKS = [
  "HDFC Bank",
  "ICICI Bank",
  "State Bank of India",
  "Axis Bank",
] as const;

const PAYABLE_INR = 18312;

const SELLER_PLANS: Record<string, { name: string; priceInr: number }> = {
  pro: { name: "Growth Pro (Monthly)", priceInr: 1499 },
  enterprise: { name: "Global Enterprise (Monthly)", priceInr: 4999 },
};

function QrCodeGraphic() {
  return (
    <svg
      viewBox="0 0 48 48"
      className="h-14 w-14 text-ink"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="6" y="6" width="14" height="14" rx="2" />
      <rect x="10" y="10" width="6" height="6" fill="currentColor" stroke="none" />
      <rect x="28" y="6" width="14" height="14" rx="2" />
      <rect x="32" y="10" width="6" height="6" fill="currentColor" stroke="none" />
      <rect x="6" y="28" width="14" height="14" rx="2" />
      <rect x="10" y="32" width="6" height="6" fill="currentColor" stroke="none" />
      <path d="M28 28h5v5h-5zM37 28h5v5h-5zM28 37h5v5h-5zM37 37h5v5h-5z" />
    </svg>
  );
}

function SlideToPayButton({
  amountLabel,
  paying,
  onConfirm,
}: {
  amountLabel: string;
  paying: boolean;
  onConfirm: () => void;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);
  const [dragX, setDragX] = useState(0);
  const [maxTravel, setMaxTravel] = useState(240);
  const [confirmed, setConfirmed] = useState(false);
  const startXRef = useRef(0);

  useEffect(() => {
    if (!paying && confirmed) {
      setConfirmed(false);
      setDragX(0);
    }
  }, [paying, confirmed]);

  function measureMax() {
    const w = trackRef.current?.clientWidth ?? 300;
    return Math.max(120, w - 56);
  }

  function onPointerDown(e: React.PointerEvent<HTMLButtonElement>) {
    if (paying || confirmed) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    const max = measureMax();
    setMaxTravel(max);
    startXRef.current = e.clientX - dragX;
    setDragging(true);
  }

  function onPointerMove(e: React.PointerEvent<HTMLButtonElement>) {
    if (!dragging || paying || confirmed) return;
    const next = Math.max(0, Math.min(maxTravel, e.clientX - startXRef.current));
    setDragX(next);
  }

  function onPointerUp() {
    if (!dragging) return;
    setDragging(false);
    if (dragX >= maxTravel * 0.85) {
      setDragX(maxTravel);
      setConfirmed(true);
      onConfirm();
    } else {
      setDragX(0);
    }
  }

  const ratio = maxTravel > 0 ? Math.min(1, dragX / maxTravel) : 0;

  return (
    <div
      ref={trackRef}
      className="relative flex h-14 w-full select-none touch-none items-center overflow-hidden rounded-full border border-outline-variant bg-seafoam p-1 shadow-base"
    >
      {/* Active progress trail */}
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-y-0 left-0 rounded-full bg-primary/20",
          !dragging && "transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
        )}
        style={{ width: `${dragX + 48}px` }}
      />

      {/* Target ring on right */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-1.5 h-11 w-11 rounded-full border-2 border-dashed border-outline-variant/80"
      />

      {/* Center prompt */}
      <span
        className="pointer-events-none relative z-10 w-full text-center text-sm font-semibold text-ink transition-opacity duration-150"
        style={{ opacity: paying || confirmed ? 1 : Math.max(0.15, 1 - ratio * 1.4) }}
      >
        {paying || confirmed
          ? "Authorizing payment…"
          : `Slide to pay · ${amountLabel}`}
      </span>

      {/* Draggable 120fps puck */}
      <button
        type="button"
        aria-label={`Slide to pay ${amountLabel}`}
        disabled={paying}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onKeyDown={(e) => {
          if ((e.key === "Enter" || e.key === " ") && !paying && !confirmed) {
            e.preventDefault();
            const max = measureMax();
            setMaxTravel(max);
            setDragX(max);
            setConfirmed(true);
            onConfirm();
          }
        }}
        style={{ transform: `translate3d(${dragX}px, 0, 0)` }}
        className={cn(
          "absolute left-1 z-20 flex h-12 w-12 cursor-grab items-center justify-center rounded-full bg-primary text-surface shadow-base will-change-transform active:cursor-grabbing disabled:opacity-75",
          !dragging && "transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
        )}
      >
        <svg
          viewBox="0 0 24 24"
          className="h-5 w-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M5 12h14M13 5l7 7-7 7" />
        </svg>
      </button>
    </div>
  );
}

export function RazorpayPaymentClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const { formatPrice } = useCurrency();

  const orderIdParam = searchParams.get("orderId");
  const paymentType = searchParams.get("type");
  const sellerPlanId = searchParams.get("planId");
  const sellerPlan =
    paymentType === "seller_plan" && sellerPlanId
      ? SELLER_PLANS[sellerPlanId] ?? null
      : null;

  const [orderId, setOrderId] = useState(
    sellerPlan ? `PLAN-${sellerPlanId?.toUpperCase()}` : (orderIdParam ?? "ZOV-2026-84912"),
  );
  const [payableInr, setPayableInr] = useState(
    sellerPlan ? sellerPlan.priceInr : PAYABLE_INR,
  );
  const [razorpayOrderId, setRazorpayOrderId] = useState<string | null>(null);
  const [razorpayKeyId, setRazorpayKeyId] = useState<string | null>(null);
  const [method, setMethod] = useState<PayMethod>("upi");
  const [selectedWallet, setSelectedWallet] = useState<string>(WALLETS[0]);
  const [selectedBank, setSelectedBank] = useState<string>(BANKS[0]);
  const [upiId, setUpiId] = useState("");
  const [showError, setShowError] = useState(false);
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    if (sellerPlan) {
      setOrderId(`PLAN-${sellerPlanId?.toUpperCase()}`);
      setPayableInr(sellerPlan.priceInr);
      return;
    }
    if (!orderIdParam) return;
    apiFetch<{
      order: { id: string; totalInr: number; razorpayOrderId?: string };
      razorpayKeyId?: string | null;
    }>(`/api/orders/${encodeURIComponent(orderIdParam)}`)
      .then((res) => {
        setOrderId(res.order.id);
        setPayableInr(res.order.totalInr);
        if (res.order.razorpayOrderId) {
          setRazorpayOrderId(res.order.razorpayOrderId);
        }
        if (res.razorpayKeyId) {
          setRazorpayKeyId(res.razorpayKeyId);
        }
      })
      .catch(() => {});
  }, [orderIdParam]);

  const tabs: { id: PayMethod; label: string; icon: typeof Upi }[] = [
    { id: "upi", label: "UPI / QR (GPay, PhonePe)", icon: Upi },
    { id: "card", label: "Cards (Visa, Mastercard, RuPay)", icon: Card },
    { id: "wallet", label: "Wallets", icon: Globe },
    { id: "netbanking", label: "Net Banking", icon: Shield },
  ];

  return (
    <>
      <header className="border-b border-outline-variant bg-surface">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
          <Link
            href={sellerPlan ? "/sell" : "/checkout"}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-ink transition-colors hover:text-primary"
          >
            <ArrowLeft className="h-4.5 w-4.5" />
            <span>{sellerPlan ? "Back to seller plans" : "Back to checkout"}</span>
          </Link>
          <div className="flex items-center gap-2.5">
            <span className="rounded-input bg-primary-tint px-2.5 py-1 text-xs font-semibold text-on-primary-tint">
              Razorpay Trusted
            </span>
            <span className="hidden text-xs text-variant sm:inline">
              PCI-DSS Compliant
            </span>
          </div>
        </div>
      </header>

      <main
        id="main"
        className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-8"
      >
        <div className="grid grid-cols-1 overflow-hidden rounded-card border border-outline-variant bg-surface shadow-base md:grid-cols-12">
          {/* Left Razorpay Merchant & Methods Sidebar */}
          <div className="flex flex-col justify-between gap-6 bg-ink p-6 text-white md:col-span-5">
            <div className="flex flex-col gap-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-input bg-primary font-display text-xl text-white">
                  Z
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">
                    {sellerPlan ? sellerPlan.name : "Zovia Marketplace"}
                  </p>
                  <p className="font-mono text-xs text-white/70">
                    {sellerPlan ? `Seller Subscription · #${orderId}` : `Order #${orderId}`}
                  </p>
                </div>
              </div>

              <div className="rounded-card bg-white/10 p-4">
                <span className="block text-xs text-white/75">
                  Payable Amount
                </span>
                <span className="font-display text-3xl font-semibold tabular-nums text-white">
                  {formatPrice(payableInr)}
                </span>
              </div>

              <nav aria-label="Payment methods" className="flex flex-col gap-1.5">
                {tabs.map((t) => {
                  const Icon = t.icon;
                  const active = method === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setMethod(t.id)}
                      className={cn(
                        "flex items-center gap-3 rounded-input px-3.5 py-3 text-left text-sm font-medium transition-colors",
                        active
                          ? "bg-primary text-white"
                          : "text-white/75 hover:bg-white/10 hover:text-white",
                      )}
                    >
                      <Icon className="h-4.5 w-4.5 shrink-0" />
                      <span>{t.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            <p className="text-xs text-white/65">
              Secured by Razorpay · Buyer Protection active
            </p>
          </div>

          {/* Right Payment Form Panel */}
          <div className="flex flex-col justify-between gap-6 p-6 sm:p-8 md:col-span-7">
            {/* UPI Panel */}
            {method === "upi" && (
              <div className="flex flex-col gap-4">
                <h1 className="font-display text-2xl text-ink">Pay with UPI</h1>
                <div className="flex items-center gap-4 rounded-card border border-outline-variant bg-background/60 p-4">
                  <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-input border border-outline-variant bg-surface">
                    <QrCodeGraphic />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-ink">
                      Scan QR with any UPI app
                    </p>
                    <p className="mt-0.5 text-xs text-variant">
                      Google Pay, PhonePe, Paytm, BHIM
                    </p>
                  </div>
                </div>
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-ink">
                    Or enter UPI ID / VPA
                  </span>
                  <input
                    type="text"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="aarav@okhdfcbank"
                    className="rounded-input border border-outline-variant bg-surface px-3 py-2.5 font-mono text-sm text-ink placeholder:text-variant/60 focus:border-primary focus:outline-none"
                  />
                </label>
              </div>
            )}

            {/* Card Panel */}
            {method === "card" && (
              <div className="flex flex-col gap-4">
                <h2 className="font-display text-2xl text-ink">
                  Pay with Credit or Debit Card
                </h2>
                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-ink">
                    Card Number
                  </span>
                  <input
                    type="text"
                    placeholder="4532 •••• •••• 8841"
                    className="rounded-input border border-outline-variant bg-surface px-3 py-2.5 font-mono text-sm text-ink placeholder:text-variant/60 focus:border-primary focus:outline-none"
                  />
                </label>
                <div className="grid grid-cols-2 gap-4">
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-ink">
                      Expiry (MM/YY)
                    </span>
                    <input
                      type="text"
                      placeholder="08/29"
                      className="rounded-input border border-outline-variant bg-surface px-3 py-2.5 font-mono text-sm text-ink placeholder:text-variant/60 focus:border-primary focus:outline-none"
                    />
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-ink">CVV</span>
                    <input
                      type="password"
                      placeholder="•••"
                      className="rounded-input border border-outline-variant bg-surface px-3 py-2.5 font-mono text-sm text-ink placeholder:text-variant/60 focus:border-primary focus:outline-none"
                    />
                  </label>
                </div>
                <label className="flex cursor-pointer items-center gap-2 text-xs text-variant">
                  <input
                    type="checkbox"
                    defaultChecked
                    className="h-4 w-4 rounded border-outline-variant text-primary accent-primary"
                  />
                  <span>
                    Tokenize &amp; save card securely per RBI guidelines
                  </span>
                </label>
              </div>
            )}

            {/* Wallet Panel */}
            {method === "wallet" && (
              <div className="flex flex-col gap-4">
                <h2 className="font-display text-2xl text-ink">
                  Select Wallet
                </h2>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {WALLETS.map((w) => {
                    const active = selectedWallet === w;
                    return (
                      <label
                        key={w}
                        className={cn(
                          "flex cursor-pointer items-center gap-2.5 rounded-input p-3.5 transition-colors",
                          active
                            ? "border-2 border-primary bg-primary-tint/40"
                            : "border border-outline-variant hover:border-primary",
                        )}
                      >
                        <input
                          type="radio"
                          name="wallet"
                          checked={active}
                          onChange={() => setSelectedWallet(w)}
                          className="h-4 w-4 text-primary accent-primary"
                        />
                        <span className="text-sm font-medium text-ink">{w}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Net Banking Panel */}
            {method === "netbanking" && (
              <div className="flex flex-col gap-4">
                <h2 className="font-display text-2xl text-ink">Net Banking</h2>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {BANKS.map((b) => {
                    const active = selectedBank === b;
                    return (
                      <label
                        key={b}
                        className={cn(
                          "flex cursor-pointer items-center gap-2.5 rounded-input p-3.5 transition-colors",
                          active
                            ? "border-2 border-primary bg-primary-tint/40"
                            : "border border-outline-variant hover:border-primary",
                        )}
                      >
                        <input
                          type="radio"
                          name="bank"
                          checked={active}
                          onChange={() => setSelectedBank(b)}
                          className="h-4 w-4 text-primary accent-primary"
                        />
                        <span className="text-sm font-medium text-ink">{b}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Payment Status Feedback */}
            {showError && (
              <div
                role="alert"
                className="rounded-input bg-error-container px-4 py-3 text-xs font-medium text-error"
              >
                Bank gateway timed out. Please retry or choose UPI for instant
                confirmation.
              </div>
            )}

            {/* Actions */}
            <div className="flex flex-col gap-3 border-t border-outline-variant pt-4">
              <SlideToPayButton
                amountLabel={formatPrice(payableInr)}
                paying={paying}
                onConfirm={async () => {
                  setPaying(true);
                  setShowError(false);

                  async function finalizeVerify(extra?: {
                    razorpayOrderId: string;
                    razorpayPaymentId: string;
                    razorpaySignature: string;
                  }) {
                    if (sellerPlan && sellerPlanId) {
                      await apiFetch("/api/seller/subscription", {
                        method: "POST",
                        body: JSON.stringify({
                          planId: sellerPlanId,
                          method,
                          ...extra,
                        }),
                      });
                      emitZoviaSync();
                      toast(`${sellerPlan.name} activated via Razorpay!`);
                      router.push("/sell/dashboard");
                      return;
                    }
                    const res = await apiFetch<{ order: { id: string } }>(
                      "/api/payments/razorpay/verify",
                      {
                        method: "POST",
                        body: JSON.stringify({
                          orderId: orderIdParam ?? undefined,
                          method,
                          ...extra,
                        }),
                      },
                    );
                    emitZoviaSync();
                    toast("Payment confirmed via Razorpay!");
                    router.push(
                      `/orders/confirmation?orderId=${encodeURIComponent(res.order.id)}`,
                    );
                  }

                  try {
                    if (
                      razorpayKeyId &&
                      razorpayOrderId &&
                      !razorpayOrderId.startsWith("order_RzP")
                    ) {
                      await new Promise<void>((resolve, reject) => {
                        const s = document.createElement("script");
                        s.src = "https://checkout.razorpay.com/v1/checkout.js";
                        s.onload = () => resolve();
                        s.onerror = () =>
                          reject(new Error("Failed to load Razorpay SDK"));
                        document.body.appendChild(s);
                      });

                      const Rzp = (
                        window as unknown as {
                          Razorpay: new (opts: Record<string, unknown>) => {
                            open: () => void;
                          };
                        }
                      ).Razorpay;

                      const rzp = new Rzp({
                        key: razorpayKeyId,
                        order_id: razorpayOrderId,
                        name: "Zovia Marketplace",
                        description: `Order #${orderId}`,
                        handler: async (resp: {
                          razorpay_order_id: string;
                          razorpay_payment_id: string;
                          razorpay_signature: string;
                        }) => {
                          try {
                            await finalizeVerify({
                              razorpayOrderId: resp.razorpay_order_id,
                              razorpayPaymentId: resp.razorpay_payment_id,
                              razorpaySignature: resp.razorpay_signature,
                            });
                          } catch (err) {
                            setShowError(true);
                            toast(
                              err instanceof Error
                                ? err.message
                                : "Signature verification failed.",
                            );
                            setPaying(false);
                          }
                        },
                        modal: {
                          ondismiss: () => setPaying(false),
                        },
                      });
                      rzp.open();
                      return;
                    }

                    await finalizeVerify();
                  } catch (err) {
                    setShowError(true);
                    toast(
                      err instanceof Error ? err.message : "Payment failed.",
                    );
                    setPaying(false);
                  }
                }}
              />
              <button
                type="button"
                onClick={() => setShowError((prev) => !prev)}
                className="text-center text-xs text-variant transition-colors hover:text-primary"
              >
                {showError
                  ? "Hide simulated failure state"
                  : "Simulate payment failure state"}
              </button>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
