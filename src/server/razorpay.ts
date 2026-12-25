import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import type { CurrencyCode } from "@/types";
import { convertFromInr } from "./pricing";

export function isRazorpayConfigured(): boolean {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  return Boolean(
    keyId &&
      keySecret &&
      !keyId.includes("your_") &&
      !keySecret.includes("your_"),
  );
}

export function getPublicRazorpayKeyId(): string | null {
  const key =
    process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ?? process.env.RAZORPAY_KEY_ID;
  if (!key || key.includes("your_")) return null;
  return key;
}

export async function createRazorpayOrder(params: {
  amountInr: number;
  currency: CurrencyCode;
  receipt: string;
}): Promise<{ id: string; mode: "live" | "sandbox" }> {
  const { amountInr, currency, receipt } = params;

  if (!isRazorpayConfigured()) {
    return {
      id: `order_RzP${randomInt(10000, 99999)}`,
      mode: "sandbox",
    };
  }

  const keyId = process.env.RAZORPAY_KEY_ID!;
  const keySecret = process.env.RAZORPAY_KEY_SECRET!;
  const converted = convertFromInr(amountInr, currency);
  const amountSubunits = Math.round(converted * 100);

  const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount: amountSubunits,
      currency,
      receipt,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Razorpay order creation failed: ${errText}`);
  }

  const data = (await res.json()) as { id: string };
  return { id: data.id, mode: "live" };
}

export function verifyRazorpaySignature(params: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}): boolean {
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keySecret) return false;

  const expected = createHmac("sha256", keySecret)
    .update(`${params.razorpayOrderId}|${params.razorpayPaymentId}`)
    .digest("hex");

  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(params.razorpaySignature, "utf8");
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}
