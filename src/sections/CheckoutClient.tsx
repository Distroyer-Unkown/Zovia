"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { CurrencyCode } from "@/types";
import { apiFetch } from "@/lib/api";
import { useCurrency } from "@/lib/currency";
import { cn } from "@/lib/cn";
import { useToast } from "@/components/Toast";
import { ArrowLeft, Lock } from "@/components/icons";

interface AddressOption {
  id: string;
  label: string;
  address: string;
  phone: string;
}

interface ShippingOption {
  id: string;
  title: string;
  detail: string;
  costInr: number;
}

const ADDRESSES: AddressOption[] = [
  {
    id: "home",
    label: "Aarav Mehta (Home)",
    address: "402 Indiranagar 100ft Rd, Bengaluru 560038, India",
    phone: "+91 98450 11223",
  },
  {
    id: "studio",
    label: "Aarav Mehta (London Studio)",
    address: "24 Clerkenwell Green, London EC1R 0NA, UK",
    phone: "+44 20 7946 0921",
  },
];

const SHIPPING_METHODS: ShippingOption[] = [
  {
    id: "express",
    title: "Zovia Express Courier (2–3 business days)",
    detail: "Live GPS tracking & insured doorstep handoff",
    costInr: 0,
  },
  {
    id: "priority",
    title: "Same-Day Priority Air (Bengaluru / Mumbai)",
    detail: "Delivered today before 9:00 PM",
    costInr: 249,
  },
];

const CHECKOUT_ITEMS = [
  { id: "ci-1", title: "SoundCraft ANC Headphones × 1", priceInr: 12499 },
  { id: "ci-2", title: "Kora Stoneware Set × 2", priceInr: 6900 },
];

export function CheckoutClient() {
  const router = useRouter();
  const { toast } = useToast();
  const { currency, select, formatPrice } = useCurrency();

  const [addresses, setAddresses] = useState<AddressOption[]>(ADDRESSES);
  const [checkoutItems, setCheckoutItems] = useState<
    Array<{ id: string; title: string; priceInr: number }>
  >([]);
  const [loadingCart, setLoadingCart] = useState(true);
  const [selectedAddress, setSelectedAddress] = useState("home");
  const [selectedShipping, setSelectedShipping] = useState("express");
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [serverDiscountInr, setServerDiscountInr] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [showAddAddr, setShowAddAddr] = useState(false);
  const [savingAddr, setSavingAddr] = useState(false);
  const [addrLabel, setAddrLabel] = useState("");
  const [addrPhone, setAddrPhone] = useState("");
  const [addrStreet, setAddrStreet] = useState("");
  const [addrCity, setAddrCity] = useState("");
  const [addrPostal, setAddrPostal] = useState("");
  const [addrCountry, setAddrCountry] = useState("India");

  useEffect(() => {
    apiFetch<{
      items: Array<{ id: string; title: string; qty: number; lineTotalInr: number }>;
      couponCode: string | null;
      discountInr?: number;
    }>("/api/cart")
      .then((data) => {
        if (Array.isArray(data.items)) {
          setCheckoutItems(
            data.items.map((i) => ({
              id: i.id,
              title: `${i.title} × ${i.qty}`,
              priceInr: i.lineTotalInr,
            })),
          );
          setAppliedCoupon(data.couponCode);
          setCouponInput(data.couponCode ?? "");
          setServerDiscountInr(
            typeof data.discountInr === "number" ? data.discountInr : null,
          );
          if (data.couponCode && typeof data.discountInr === "number") {
            setCouponFeedback({
              text:
                data.discountInr > 0
                  ? `${data.couponCode} applied (−${formatPrice(data.discountInr)}).`
                  : `${data.couponCode} applied.`,
              valid: true,
            });
          } else {
            setCouponFeedback({ text: "", valid: true });
          }
        }
      })
      .catch(() => {
        setCheckoutItems(CHECKOUT_ITEMS);
      })
      .finally(() => setLoadingCart(false));

    apiFetch<{
      addresses: Array<{
        id: string;
        label: string;
        street: string;
        city: string;
        postalCode: string;
        country: string;
        phone: string;
        isDefault: boolean;
      }>;
    }>("/api/addresses")
      .then((res) => {
        if (Array.isArray(res.addresses)) {
          if (res.addresses.length > 0) {
            setAddresses(
              res.addresses.map((a) => ({
                id: a.id,
                label: a.label,
                address: `${a.street}, ${a.city} ${a.postalCode}, ${a.country}`,
                phone: a.phone,
              })),
            );
            const def =
              res.addresses.find((a) => a.isDefault) ?? res.addresses[0];
            if (def) setSelectedAddress(def.id);
          } else {
            setAddresses([]);
            setSelectedAddress("");
            setShowAddAddr(true);
          }
        }
      })
      .catch(() => {});
  }, []);
  const [couponFeedback, setCouponFeedback] = useState<{
    text: string;
    valid: boolean;
  }>({
    text: "",
    valid: true,
  });

  const subtotalInr = useMemo(
    () => checkoutItems.reduce((sum, item) => sum + item.priceInr, 0),
    [checkoutItems],
  );

  const discountInr = useMemo(() => {
    if (serverDiscountInr !== null) return serverDiscountInr;
    if (appliedCoupon === "SAVE20") {
      return Math.round(subtotalInr * 0.2);
    }
    return 0;
  }, [serverDiscountInr, appliedCoupon, subtotalInr]);

  const shippingCostInr =
    SHIPPING_METHODS.find((m) => m.id === selectedShipping)?.costInr ?? 0;

  const taxableInr = Math.max(0, subtotalInr - discountInr);
  const gstInr = Math.round(taxableInr * 0.18);
  const payableTotalInr = taxableInr + gstInr + shippingCostInr;

  async function validateCoupon() {
    const val = couponInput.trim().toUpperCase();
    try {
      const res = await apiFetch<{
        applied: boolean;
        description: string | null;
        couponCode: string | null;
        discountInr: number;
      }>("/api/cart/coupon", {
        method: "POST",
        body: JSON.stringify({ code: val || null }),
      });
      setAppliedCoupon(res.couponCode ?? (val || null));
      setCouponInput(res.couponCode ?? val);
      setServerDiscountInr(
        typeof res.discountInr === "number" ? res.discountInr : 0,
      );
      setCouponFeedback({
        text: !val
          ? "Coupon cleared."
          : res.description
            ? `${val}: ${res.description}`
            : `${val} applied.`,
        valid: true,
      });
    } catch (err) {
      setAppliedCoupon(null);
      setServerDiscountInr(null);
      setCouponFeedback({
        text:
          err instanceof Error
            ? err.message
            : "Invalid coupon code. Try SAVE20, FREESHIP, or a seller coupon.",
        valid: false,
      });
    }
  }

  return (
    <>
      {/* Focused Checkout Header */}
      <header className="sticky top-0 z-40 border-b border-outline-variant bg-surface">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 lg:px-6">
          <Link
            href="/cart"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-ink transition-colors hover:text-primary"
          >
            <ArrowLeft className="h-4.5 w-4.5" />
            <span>Back to cart</span>
          </Link>

          <Link href="/" className="flex items-center gap-2">
            <svg
              className="h-7 w-7 text-primary"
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
              Zovia Checkout
            </span>
          </Link>

          <div className="flex items-center gap-1.5 text-xs font-medium text-success">
            <Lock className="h-4 w-4" />
            <span>256-bit SSL</span>
          </div>
        </div>
      </header>

      <main
        id="main"
        className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 items-start gap-8 px-4 py-6 lg:grid-cols-12 lg:px-6"
      >
        {/* Left Form Column */}
        <div className="flex flex-col gap-6 lg:col-span-8">
          {/* 1. Delivery Address */}
          <section className="flex flex-col gap-4 rounded-card border border-outline-variant bg-surface p-6 shadow-base">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-2xl text-ink">
                1. Delivery Address
              </h2>
              <button
                type="button"
                aria-label="Add new delivery address"
                onClick={() => setShowAddAddr((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-surface px-3.5 py-1.5 text-xs font-semibold text-primary transition-colors hover:border-primary hover:bg-primary-tint/50"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                >
                  <path d={showAddAddr ? "M18 6 6 18M6 6l12 12" : "M12 5v14M5 12h14"} />
                </svg>
                <span>{showAddAddr ? "Cancel" : "Add address"}</span>
              </button>
            </div>

            {showAddAddr && (
              <div className="grid grid-cols-1 gap-3 rounded-card border border-primary/40 bg-background/60 p-4 sm:grid-cols-2">
                <input
                  type="text"
                  value={addrLabel}
                  onChange={(e) => setAddrLabel(e.target.value)}
                  placeholder="Full Name / Label (e.g. Home)"
                  className="rounded-input border border-outline-variant bg-surface px-3 py-2 text-xs text-ink focus:border-primary focus:outline-none"
                />
                <input
                  type="tel"
                  value={addrPhone}
                  onChange={(e) => setAddrPhone(e.target.value)}
                  placeholder="Mobile (e.g. +91 98765 43210)"
                  className="rounded-input border border-outline-variant bg-surface px-3 py-2 font-mono text-xs text-ink focus:border-primary focus:outline-none"
                />
                <input
                  type="text"
                  value={addrStreet}
                  onChange={(e) => setAddrStreet(e.target.value)}
                  placeholder="Street address, apartment, landmark"
                  className="rounded-input border border-outline-variant bg-surface px-3 py-2 text-xs text-ink focus:border-primary focus:outline-none sm:col-span-2"
                />
                <input
                  type="text"
                  value={addrCity}
                  onChange={(e) => setAddrCity(e.target.value)}
                  placeholder="City"
                  className="rounded-input border border-outline-variant bg-surface px-3 py-2 text-xs text-ink focus:border-primary focus:outline-none"
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={addrPostal}
                    onChange={(e) => setAddrPostal(e.target.value)}
                    placeholder="PIN / ZIP"
                    className="w-1/2 rounded-input border border-outline-variant bg-surface px-3 py-2 font-mono text-xs text-ink focus:border-primary focus:outline-none"
                  />
                  <input
                    type="text"
                    value={addrCountry}
                    onChange={(e) => setAddrCountry(e.target.value)}
                    placeholder="Country"
                    className="w-1/2 rounded-input border border-outline-variant bg-surface px-3 py-2 text-xs text-ink focus:border-primary focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  disabled={savingAddr}
                  onClick={async () => {
                    if (
                      !addrLabel.trim() ||
                      !addrStreet.trim() ||
                      !addrCity.trim() ||
                      !addrPostal.trim() ||
                      !addrPhone.trim()
                    ) {
                      toast("Please fill in all address fields.");
                      return;
                    }
                    setSavingAddr(true);
                    try {
                      const res = await apiFetch<{
                        addresses: Array<{
                          id: string;
                          label: string;
                          street: string;
                          city: string;
                          postalCode: string;
                          country: string;
                          phone: string;
                          isDefault: boolean;
                        }>;
                      }>("/api/addresses", {
                        method: "POST",
                        body: JSON.stringify({
                          label: addrLabel,
                          street: addrStreet,
                          city: addrCity,
                          postalCode: addrPostal,
                          country: addrCountry,
                          phone: addrPhone,
                          isDefault: addresses.length === 0,
                        }),
                      });
                      const mapped = res.addresses.map((a) => ({
                        id: a.id,
                        label: a.label,
                        address: `${a.street}, ${a.city} ${a.postalCode}, ${a.country}`,
                        phone: a.phone,
                      }));
                      setAddresses(mapped);
                      const newest = mapped[mapped.length - 1];
                      if (newest) setSelectedAddress(newest.id);
                      setShowAddAddr(false);
                      setAddrLabel("");
                      setAddrPhone("");
                      setAddrStreet("");
                      setAddrCity("");
                      setAddrPostal("");
                      toast("Delivery address saved & selected");
                    } catch (err) {
                      toast(
                        err instanceof Error
                          ? err.message
                          : "Could not save address.",
                      );
                    } finally {
                      setSavingAddr(false);
                    }
                  }}
                  className="rounded-full bg-primary py-2.5 text-xs font-semibold text-surface transition-colors hover:bg-primary-container disabled:opacity-60 sm:col-span-2"
                >
                  {savingAddr ? "Saving address…" : "Save & use this address"}
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {addresses.map((addr) => {
                const active = selectedAddress === addr.id;
                return (
                  <label
                    key={addr.id}
                    className={cn(
                      "flex cursor-pointer items-start gap-3 rounded-input p-4 transition-colors",
                      active
                        ? "border-2 border-primary bg-primary-tint/40"
                        : "border border-outline-variant bg-surface hover:border-primary",
                    )}
                  >
                    <input
                      type="radio"
                      name="address"
                      checked={active}
                      onChange={() => setSelectedAddress(addr.id)}
                      className="mt-1 h-4 w-4 text-primary accent-primary focus:ring-primary"
                    />
                    <div className="flex flex-col gap-0.5">
                      <span className="text-sm font-semibold text-ink">
                        {addr.label}
                      </span>
                      <span className="text-xs text-variant">
                        {addr.address}
                      </span>
                      <span className="mt-0.5 font-mono text-xs text-variant">
                        {addr.phone}
                      </span>
                    </div>
                  </label>
                );
              })}
            </div>
          </section>

          {/* 2. Delivery Method */}
          <section className="flex flex-col gap-4 rounded-card border border-outline-variant bg-surface p-6 shadow-base">
            <h2 className="font-display text-2xl text-ink">
              2. Delivery Method
            </h2>
            <div className="flex flex-col gap-3">
              {SHIPPING_METHODS.map((method) => {
                const active = selectedShipping === method.id;
                return (
                  <label
                    key={method.id}
                    className={cn(
                      "flex cursor-pointer items-center justify-between gap-4 rounded-input p-4 transition-colors",
                      active
                        ? "border-2 border-primary bg-primary-tint/40"
                        : "border border-outline-variant bg-surface hover:border-primary",
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="shipping"
                        checked={active}
                        onChange={() => setSelectedShipping(method.id)}
                        className="h-4 w-4 text-primary accent-primary focus:ring-primary"
                      />
                      <div>
                        <span className="block text-sm font-semibold text-ink">
                          {method.title}
                        </span>
                        <span className="text-xs text-variant">
                          {method.detail}
                        </span>
                      </div>
                    </div>
                    {method.costInr === 0 ? (
                      <span className="text-sm font-semibold text-success">
                        Free
                      </span>
                    ) : (
                      <span className="font-semibold tabular-nums text-ink">
                        {formatPrice(method.costInr)}
                      </span>
                    )}
                  </label>
                );
              })}
            </div>
          </section>

          {/* 3. Billing Currency & Promo Coupon */}
          <section className="grid grid-cols-1 gap-4 rounded-card border border-outline-variant bg-surface p-6 shadow-base md:grid-cols-2">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-ink">
                Billing Currency
              </span>
              <select
                value={currency}
                onChange={(e) => select(e.target.value as CurrencyCode)}
                className="rounded-input border border-outline-variant bg-surface px-3 py-2.5 text-sm text-ink focus:border-primary focus:outline-none"
              >
                <option value="INR">
                  INR (₹) — Indian Rupee (UPI &amp; Domestic Cards)
                </option>
                <option value="USD">
                  USD ($) — US Dollar (International Cards)
                </option>
                <option value="GBP">GBP (£) — British Pound</option>
              </select>
            </label>

            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-ink">
                Promo Coupon
              </span>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  aria-label="Promo coupon code"
                  className="flex-1 rounded-input border border-outline-variant bg-surface px-3 py-2 font-mono text-xs uppercase text-ink focus:border-primary focus:outline-none"
                />
                <button
                  type="button"
                  onClick={validateCoupon}
                  className="rounded-input bg-primary-tint px-4 py-2 text-xs font-semibold text-on-primary-tint transition-colors hover:bg-primary/20"
                >
                  Apply
                </button>
              </div>
              <span
                className={cn(
                  "text-xs",
                  couponFeedback.valid ? "text-success" : "text-error",
                )}
              >
                {couponFeedback.text}
              </span>
            </div>
          </section>
        </div>

        {/* Right Order Summary */}
        <aside className="flex flex-col gap-4 rounded-card border border-outline-variant bg-surface p-6 shadow-base lg:col-span-4">
          <h2 className="font-display text-2xl text-ink">Order Summary</h2>

          <div className="flex flex-col gap-2.5 border-b border-outline-variant pb-4">
            {loadingCart ? (
              <div className="shimmer h-12 rounded-input bg-background" />
            ) : checkoutItems.length === 0 ? (
              <p className="text-xs text-variant">
                Your cart is empty.{" "}
                <Link href="/products" className="font-semibold text-primary underline">
                  Add products
                </Link>
              </p>
            ) : (
              checkoutItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2 text-sm"
                >
                  <span className="text-ink">{item.title}</span>
                  <span className="font-medium tabular-nums text-ink">
                    {formatPrice(item.priceInr)}
                  </span>
                </div>
              ))
            )}
          </div>

          <div className="flex flex-col gap-2 text-sm">
            <div className="flex justify-between">
              <span className="text-variant">Subtotal</span>
              <span className="tabular-nums text-ink">
                {formatPrice(subtotalInr)}
              </span>
            </div>
            {discountInr > 0 && (
              <div className="flex justify-between text-success">
                <span>Discount ({appliedCoupon})</span>
                <span className="tabular-nums">−{formatPrice(discountInr)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-variant">Tax (GST 18%)</span>
              <span className="tabular-nums text-ink">
                {formatPrice(gstInr)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-variant">Delivery</span>
              {shippingCostInr === 0 ? (
                <span className="font-medium text-success">Free</span>
              ) : (
                <span className="tabular-nums text-ink">
                  {formatPrice(shippingCostInr)}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-baseline justify-between border-t border-outline-variant pt-4">
            <span className="text-base font-semibold text-ink">
              Payable Total
            </span>
            <span className="font-display text-2xl font-semibold tabular-nums text-ink">
              {formatPrice(payableTotalInr)}
            </span>
          </div>

          <button
            type="button"
            disabled={submitting}
            onClick={async () => {
              setSubmitting(true);
              try {
                const res = await apiFetch<{ order: { id: string } }>(
                  "/api/checkout",
                  {
                    method: "POST",
                    body: JSON.stringify({
                      addressId: selectedAddress,
                      shippingMethod: selectedShipping,
                      currency,
                      couponCode: appliedCoupon,
                    }),
                  },
                );
                router.push(
                  `/payment?orderId=${encodeURIComponent(res.order.id)}`,
                );
              } catch (err) {
                toast(
                  err instanceof Error
                    ? err.message
                    : "Could not create checkout order.",
                );
                setSubmitting(false);
              }
            }}
            className="inline-flex w-full items-center justify-center gap-2 rounded-input bg-primary px-6 py-3.5 text-sm font-semibold text-surface shadow-base transition-colors hover:bg-primary-container disabled:opacity-60"
          >
            <Lock className="h-4 w-4" />
            <span>
              {submitting
                ? "Creating order…"
                : `Pay ${formatPrice(payableTotalInr)} with Razorpay`}
            </span>
          </button>
        </aside>
      </main>
    </>
  );
}
