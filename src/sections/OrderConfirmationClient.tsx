"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { useCurrency } from "@/lib/currency";
import { Price } from "@/components/Price";
import { Check, Shipping } from "@/components/icons";

const TRACKING_STEPS = [
  {
    id: "confirmed",
    title: "Order Confirmed",
    detail: "Dec 24, 09:14 AM",
    status: "done" as const,
  },
  {
    id: "packed",
    title: "Packed by Seller",
    detail: "Dec 24, 02:30 PM",
    status: "done" as const,
  },
  {
    id: "transit",
    title: "In Transit",
    detail: "Bengaluru Hub → Indiranagar",
    status: "active" as const,
  },
  {
    id: "delivered",
    title: "Delivered",
    detail: "Expected Dec 28",
    status: "pending" as const,
  },
];

const ORDER_ITEMS = [
  {
    id: "oi-1",
    productId: "cat-1",
    title: "SoundCraft ANC Studio Headphones",
    meta: "Qty: 1 · SoundCraft Global",
    priceInr: 12499,
    image: "/images/product-headphones.svg",
    imageAlt: "SoundCraft ANC Studio Headphones",
  },
  {
    id: "oi-2",
    productId: "cat-3",
    title: "Kora Stoneware Vase & Bowl Set",
    meta: "Qty: 2 · Kora Home Studio",
    priceInr: 6900,
    image: "/images/spotlight-vessel.svg",
    imageAlt: "Kora Stoneware Vase & Bowl Set",
  },
];

export function OrderConfirmationClient() {
  const searchParams = useSearchParams();
  const orderIdParam = searchParams.get("orderId");
  const { currency, formatPrice } = useCurrency();

  const [orderId, setOrderId] = useState(orderIdParam ?? "ZOV-2026-84912");
  const [awb, setAwb] = useState("BLR-99201482");
  const [totalInr, setTotalInr] = useState(18312);
  const [items, setItems] = useState(ORDER_ITEMS);

  useEffect(() => {
    if (!orderIdParam) return;
    apiFetch<{
      order: {
        id: string;
        awb?: string;
        totalInr: number;
        items: Array<{
          productId: string;
          title: string;
          maker: string;
          unitPriceInr: number;
          qty: number;
          image: string;
        }>;
      };
    }>(`/api/orders/${encodeURIComponent(orderIdParam)}`)
      .then((res) => {
        setOrderId(res.order.id);
        if (res.order.awb) setAwb(res.order.awb);
        setTotalInr(res.order.totalInr);
        if (res.order.items.length > 0) {
          setItems(
            res.order.items.map((it, idx) => ({
              id: `oi-${idx}`,
              productId: it.productId,
              title: it.title,
              meta: `Qty: ${it.qty} · ${it.maker}`,
              priceInr: it.unitPriceInr * it.qty,
              image: it.image,
              imageAlt: it.title,
            })),
          );
        }
      })
      .catch(() => {});
  }, [orderIdParam]);

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
      {/* Success Banner */}
      <section className="flex flex-col items-start justify-between gap-4 rounded-card border border-outline-variant bg-surface p-6 shadow-base sm:flex-row sm:items-center sm:p-8">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-success-container text-success">
            <Check className="h-6 w-6" />
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-success">
              Payment Confirmed via Razorpay UPI
            </span>
            <h1 className="font-display text-2xl leading-tight text-ink sm:text-3xl lg:text-4xl">
              Thank you, Aarav! Order #{orderId}
            </h1>
            <p className="text-sm text-variant">
              Confirmation sent to aarav.mehta@zovia-user.in · Estimated
              delivery: Sat, Dec 28
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
          <Link
            href="/orders/return"
            className="rounded-input border border-outline-variant bg-surface px-4 py-2.5 text-xs font-semibold text-ink transition-colors hover:border-primary"
          >
            Request return
          </Link>
          <Link
            href="/products"
            className="rounded-input bg-primary px-4 py-2.5 text-xs font-semibold text-surface transition-colors hover:bg-primary-container"
          >
            Continue shopping
          </Link>
        </div>
      </section>

      {/* Live Order Tracking Timeline */}
      <section className="flex flex-col gap-5 rounded-card border border-outline-variant bg-surface p-6 shadow-base">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-2xl text-ink">Shipment Tracking</h2>
          <span className="rounded-pill bg-primary-tint px-3 py-1 font-mono text-xs font-medium text-on-primary-tint">
            AWB: {awb}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          {TRACKING_STEPS.map((step) => {
            if (step.status === "done") {
              return (
                <div
                  key={step.id}
                  className="flex flex-col gap-1.5 rounded-card border border-success bg-success-container/40 p-4"
                >
                  <Check className="h-5 w-5 text-success" />
                  <span className="text-sm font-semibold text-ink">
                    {step.title}
                  </span>
                  <span className="text-xs tabular-nums text-variant">
                    {step.detail}
                  </span>
                </div>
              );
            }
            if (step.status === "active") {
              return (
                <div
                  key={step.id}
                  className="flex flex-col gap-1.5 rounded-card border-2 border-primary bg-primary-tint p-4"
                >
                  <Shipping className="h-5 w-5 text-primary" />
                  <span className="text-sm font-semibold text-primary">
                    {step.title}
                  </span>
                  <span className="text-xs text-variant">{step.detail}</span>
                </div>
              );
            }
            return (
              <div
                key={step.id}
                className="flex flex-col gap-1.5 rounded-card border border-outline-variant bg-background/60 p-4"
              >
                <div className="h-5 w-5 rounded-full border-2 border-outline-variant" />
                <span className="text-sm font-semibold text-variant">
                  {step.title}
                </span>
                <span className="text-xs text-variant">{step.detail}</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Items & Delivery / Payment */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
        <section className="flex flex-col gap-4 rounded-card border border-outline-variant bg-surface p-6 shadow-base md:col-span-7">
          <h2 className="font-display text-xl text-ink">Items in this order</h2>
          <div className="flex flex-col divide-y divide-outline-variant/70">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-4 py-3 first:pt-0 last:pb-0"
              >
                <Link
                  href={`/products/${item.productId}`}
                  className="relative h-16 w-16 shrink-0 overflow-hidden rounded-input bg-seafoam/40"
                >
                  <Image
                    src={item.image}
                    alt={item.imageAlt}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </Link>
                <div className="flex-1">
                  <Link
                    href={`/products/${item.productId}`}
                    className="text-sm font-semibold text-ink transition-colors hover:text-primary"
                  >
                    {item.title}
                  </Link>
                  <p className="text-xs text-variant">{item.meta}</p>
                </div>
                <Price inr={item.priceInr} className="text-sm font-semibold" />
              </div>
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-3 rounded-card border border-outline-variant bg-surface p-6 shadow-base md:col-span-5">
          <h2 className="font-display text-xl text-ink">
            Delivery &amp; Payment
          </h2>
          <p className="text-sm leading-relaxed text-variant">
            Aarav Mehta
            <br />
            402 Indiranagar 100ft Rd, Bengaluru 560038, India
          </p>
          <div className="mt-2 flex items-center justify-between border-t border-outline-variant pt-3 text-sm font-semibold text-ink">
            <span>Total Paid ({currency})</span>
            <span className="tabular-nums">{formatPrice(totalInr)}</span>
          </div>
        </section>
      </div>
    </div>
  );
}
