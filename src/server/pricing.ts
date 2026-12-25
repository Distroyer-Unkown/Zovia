import type { CurrencyCode } from "@/types";
import type { ShippingMethodId } from "./types";

export const VALID_COUPONS: Record<
  string,
  { type: "percent" | "shipping"; value: number; description: string }
> = {
  SAVE20: {
    type: "percent",
    value: 0.2,
    description: "20% off eligible items",
  },
  FREESHIP: {
    type: "shipping",
    value: 0,
    description: "Free express global shipping",
  },
};

export const SHIPPING_RATES_INR: Record<ShippingMethodId, number> = {
  express: 0,
  priority: 249,
};

export const GST_RATE = 0.18;

export function calculateOrderTotals(params: {
  subtotalInr: number;
  couponCode: string | null;
  shippingMethod?: ShippingMethodId;
}) {
  const { subtotalInr, couponCode, shippingMethod = "express" } = params;
  const normalizedCoupon = couponCode?.trim().toUpperCase() || null;
  const coupon = normalizedCoupon ? VALID_COUPONS[normalizedCoupon] : null;

  const discountInr =
    coupon?.type === "percent" ? Math.round(subtotalInr * coupon.value) : 0;
  const taxableInr = Math.max(0, subtotalInr - discountInr);
  const gstInr = Math.round(taxableInr * GST_RATE);
  const shippingInr =
    coupon?.type === "shipping" && shippingMethod === "express"
      ? 0
      : SHIPPING_RATES_INR[shippingMethod];
  const totalInr = taxableInr + gstInr + shippingInr;

  return {
    couponCode: coupon ? normalizedCoupon : null,
    subtotalInr,
    discountInr,
    gstInr,
    shippingInr,
    totalInr,
  };
}

export function convertFromInr(
  inr: number,
  currency: CurrencyCode,
): number {
  switch (currency) {
    case "USD":
      return Number((inr * 0.012).toFixed(2));
    case "GBP":
      return Number((inr * 0.0092).toFixed(2));
    default:
      return inr;
  }
}
