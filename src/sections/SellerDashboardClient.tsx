"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { apiFetch, emitZoviaSync } from "@/lib/api";
import { useCurrency } from "@/lib/currency";
import { cn } from "@/lib/cn";
import { useToast } from "@/components/Toast";

interface SellerCoupon {
  id: string;
  code: string;
  discountPercent: number;
  productIds: string[];
  description: string;
  usesCount?: number;
  discountGivenInr?: number;
  revenueInr?: number;
}

interface SellerOrder {
  id: string;
  product: string;
  destination: string;
  amount: string;
  status: "In Transit" | "Delivered" | "Pack Today";
}

const INITIAL_ORDERS: SellerOrder[] = [
  {
    id: "#ZOV-84912",
    product: "SoundCraft ANC Headphones",
    destination: "Bengaluru, IN",
    amount: "₹12,499",
    status: "In Transit",
  },
  {
    id: "#ZOV-84905",
    product: "Auralis Smart Desk Speaker",
    destination: "London, UK",
    amount: "£79.00",
    status: "Delivered",
  },
  {
    id: "#ZOV-84891",
    product: "Keyflow 75% Mechanical",
    destination: "Austin, US",
    amount: "$99.00",
    status: "Pack Today",
  },
];

const STATUS_BADGE: Record<SellerOrder["status"], string> = {
  "In Transit": "bg-primary-tint text-primary",
  Delivered: "bg-success-container text-success",
  "Pack Today": "bg-warning-container text-warning",
};

export function SellerDashboardClient() {
  const { toast } = useToast();
  const { formatPrice } = useCurrency();

  const [activeTab, setActiveTab] = useState<"overview" | "catalog" | "coupons">("overview");
  const [showAddForm, setShowAddForm] = useState(false);
  const [activeProducts, setActiveProducts] = useState(0);
  const [catalogItems, setCatalogItems] = useState<
    Array<{ id: string; title: string; priceInr: number; category?: string }>
  >([]);
  const [recentOrders, setRecentOrders] = useState<SellerOrder[]>(INITIAL_ORDERS);
  const [planName, setPlanName] = useState("Growth Pro");
  const [planFeeInr, setPlanFeeInr] = useState(1499);
  const [commissionPct, setCommissionPct] = useState("3.5%");
  const [newTitle, setNewTitle] = useState("");
  const [newPrice, setNewPrice] = useState("");
  const [newImageUrl, setNewImageUrl] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [sellerCoupons, setSellerCoupons] = useState<SellerCoupon[]>([]);
  const [couponCode, setCouponCode] = useState("");
  const [couponDiscount, setCouponDiscount] = useState("15");
  const [couponProductIds, setCouponProductIds] = useState<string[]>([]);
  const [creatingCoupon, setCreatingCoupon] = useState(false);

  useEffect(() => {
    apiFetch<{
      activeProducts: number;
      seller: {
        planId: "starter" | "pro" | "enterprise";
        monthlyFeeInr: number;
        commissionRate: number;
      };
      recentOrders?: Array<{
        id: string;
        product: string;
        destination: string;
        amountInr: number;
        status: string;
      }>;
    }>("/api/seller/overview")
      .then((res) => {
        if (typeof res.activeProducts === "number") {
          setActiveProducts(res.activeProducts);
        }
        const names = {
          starter: "Starter",
          pro: "Growth Pro",
          enterprise: "Global Enterprise",
        } as const;
        setPlanName(names[res.seller.planId]);
        setPlanFeeInr(res.seller.monthlyFeeInr);
        setCommissionPct(`${(res.seller.commissionRate * 100).toFixed(1)}%`);
        if (Array.isArray(res.recentOrders) && res.recentOrders.length > 0) {
          const mappedStatus: Record<string, SellerOrder["status"]> = {
            in_transit: "In Transit",
            delivered: "Delivered",
            confirmed: "Pack Today",
            packed: "Pack Today",
            pending_payment: "Pack Today",
          };
          setRecentOrders(
            res.recentOrders.map((o) => ({
              id: o.id.startsWith("#") ? o.id : `#${o.id}`,
              product: o.product,
              destination: o.destination,
              amount: formatPrice(o.amountInr),
              status: mappedStatus[o.status] ?? "In Transit",
            })),
          );
        }
      })
      .catch(() => {});

    apiFetch<{
      items: Array<{ id: string; title: string; priceInr: number; category?: string }>;
    }>("/api/products?pageSize=50")
      .then((res) => {
        if (Array.isArray(res.items)) {
          setCatalogItems(res.items);
          setCouponProductIds((prev) =>
            prev.length === 0 ? res.items.slice(0, 3).map((i) => i.id) : prev,
          );
        }
      })
      .catch(() => {});

    apiFetch<{ coupons: SellerCoupon[] }>("/api/seller/coupons")
      .then((res) => {
        if (Array.isArray(res.coupons)) {
          setSellerCoupons(res.coupons);
        }
      })
      .catch(() => {});
  }, [formatPrice]);

  async function handleAddProduct(e: FormEvent) {
    e.preventDefault();
    if (!newTitle.trim()) return;
    try {
      const res = await apiFetch<{
        product: { id: string; title: string; priceInr: number; category?: string };
      }>("/api/products", {
        method: "POST",
        body: JSON.stringify({
          title: newTitle.trim(),
          priceInr: Number(newPrice || 4999),
          image: newImageUrl || undefined,
        }),
      });
      setCatalogItems((prev) => [res.product, ...prev]);
      setActiveProducts((c) => c + 1);
      emitZoviaSync();
      toast(`Added "${newTitle.trim()}" to your catalog`);
      setNewTitle("");
      setNewPrice("");
      setNewImageUrl("");
      setShowAddForm(false);
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not publish listing.");
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      {/* Focused Seller Central Header */}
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
            <span className="whitespace-nowrap font-display text-base text-ink sm:text-xl">
              Zovia Seller Central
            </span>
          </Link>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <span className="whitespace-nowrap rounded-pill bg-primary-tint px-2.5 py-1 text-[11px] font-semibold text-primary sm:px-3 sm:text-xs">
              {planName}
            </span>
            <Link
              href="/"
              className="hidden text-sm font-medium text-variant transition-colors hover:text-primary sm:inline"
            >
              View Storefront
            </Link>
          </div>
        </div>
      </header>

      <main
        id="main"
        className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-8 lg:px-6"
      >
        {/* Overview Title Row */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl leading-tight text-ink lg:text-4xl">
              SoundCraft Global · Seller Overview
            </h1>
            <p className="mt-0.5 text-sm text-variant">
              Bengaluru Fulfillment Hub · Multi-currency settlement enabled
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAddForm((prev) => !prev)}
            className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-surface transition-colors hover:bg-primary-container"
          >
            {showAddForm ? "Close form" : "+ Add new product"}
          </button>
        </div>

        {/* Optional Quick-Add Product Drawer */}
        {showAddForm && (
          <form
            onSubmit={handleAddProduct}
            className="grid grid-cols-1 items-end gap-4 rounded-card border border-primary/40 bg-surface p-5 shadow-base sm:grid-cols-12"
          >
            <label className="flex flex-col gap-1 sm:col-span-6">
              <span className="text-xs font-semibold text-ink">
                Product Title
              </span>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g. SoundCraft Studio Monitor Stand"
                className="rounded-input border border-outline-variant bg-surface px-3 py-2 text-sm text-ink focus:border-primary focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1 sm:col-span-3">
              <span className="text-xs font-semibold text-ink">
                Price (INR)
              </span>
              <input
                type="number"
                min="1"
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
                placeholder="4999"
                className="rounded-input border border-outline-variant bg-surface px-3 py-2 font-mono text-sm text-ink focus:border-primary focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1 sm:col-span-9">
              <span className="text-xs font-semibold text-ink">
                Product Image (optional — uploaded to Supabase Storage)
              </span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/svg+xml"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  setUploadingImage(true);
                  try {
                    const fd = new FormData();
                    fd.append("file", file);
                    fd.append("folder", "products");
                    const r = await fetch("/api/uploads", {
                      method: "POST",
                      body: fd,
                    });
                    const json = (await r.json()) as {
                      ok: boolean;
                      data?: { url: string };
                      error?: { message: string };
                    };
                    if (!r.ok || !json.ok || !json.data) {
                      throw new Error(json.error?.message ?? "Upload failed");
                    }
                    setNewImageUrl(json.data.url);
                    toast(`Uploaded ${file.name}`);
                  } catch (err) {
                    toast(
                      err instanceof Error ? err.message : "Image upload failed",
                    );
                  } finally {
                    setUploadingImage(false);
                  }
                }}
                className="rounded-input border border-outline-variant bg-surface px-3 py-1.5 text-xs text-ink file:mr-3 file:rounded-md file:border-0 file:bg-primary-tint file:px-3 file:py-1 file:text-xs file:font-semibold file:text-primary"
              />
            </label>
            <button
              type="submit"
              disabled={uploadingImage}
              className="rounded-input bg-primary px-4 py-2 text-sm font-semibold text-surface transition-colors hover:bg-primary-container disabled:opacity-60 sm:col-span-3"
            >
              {uploadingImage ? "Uploading…" : "Publish Listing"}
            </button>
          </form>
        )}

        {/* KPI Metrics */}
        <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <article className="min-w-0 rounded-card border border-outline-variant bg-surface p-4 shadow-base sm:p-5">
            <span className="text-xs text-variant">30-Day Revenue</span>
            <p className="mt-1 truncate font-display text-xl font-semibold tabular-nums text-ink sm:text-2xl lg:text-3xl">
              {formatPrice(1482400)}
            </p>
            <span className="text-[11px] font-medium text-success sm:text-xs">
              +18.4% vs last month
            </span>
          </article>

          <article className="min-w-0 rounded-card border border-outline-variant bg-surface p-4 shadow-base sm:p-5">
            <span className="text-xs text-variant">Orders Fulfilled</span>
            <p className="mt-1 truncate font-display text-xl font-semibold tabular-nums text-ink sm:text-2xl lg:text-3xl">
              1,284
            </p>
            <span className="text-[11px] font-medium text-primary sm:text-xs">
              99.2% on-time dispatch
            </span>
          </article>

          <article className="min-w-0 rounded-card border border-outline-variant bg-surface p-4 shadow-base sm:p-5">
            <span className="text-xs text-variant">Active Products</span>
            <p className="mt-1 truncate font-display text-xl font-semibold tabular-nums text-ink sm:text-2xl lg:text-3xl">
              {activeProducts}
            </p>
            <span className="text-[11px] font-medium text-warning sm:text-xs">
              3 low-stock alerts
            </span>
          </article>

          <article className="min-w-0 rounded-card border border-outline-variant bg-surface p-4 shadow-base sm:p-5">
            <span className="text-xs text-variant">Repeat Customers</span>
            <p className="mt-1 truncate font-display text-xl font-semibold tabular-nums text-ink sm:text-2xl lg:text-3xl">
              642
            </p>
            <span className="text-[11px] font-medium text-success sm:text-xs">
              4.9 ★ avg store rating
            </span>
          </article>
        </section>

        {/* Minimalist Tab Switcher */}
        <div
          role="tablist"
          aria-label="Seller dashboard sections"
          className="inline-flex w-full max-w-md rounded-full border border-outline-variant bg-surface p-1 shadow-base"
        >
          {(
            [
              { id: "overview", label: "Orders & Plan" },
              { id: "catalog", label: `Catalog (${catalogItems.length})` },
              { id: "coupons", label: `Coupons (${sellerCoupons.length})` },
            ] as const
          ).map((t) => {
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(t.id)}
                className={cn(
                  "flex-1 rounded-full px-3 py-2 text-xs font-semibold transition-colors",
                  active
                    ? "bg-primary text-surface"
                    : "text-variant hover:text-ink",
                )}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Orders & Subscription Split */}
        {activeTab === "overview" && (
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <section className="min-w-0 rounded-card border border-outline-variant bg-surface p-5 shadow-base sm:p-6 lg:col-span-8">
            <h2 className="mb-4 font-display text-2xl text-ink">
              Recent Orders &amp; Products
            </h2>
            <div className="overflow-x-auto">
            <table className="w-full min-w-[460px] border-collapse text-left">
              <thead>
                <tr className="border-b border-outline-variant text-xs font-semibold text-variant">
                  <th className="py-2 pr-4">Order ID</th>
                  <th className="py-2 pr-4">Product</th>
                  <th className="py-2 pr-4">Destination</th>
                  <th className="py-2 pr-4">Amount</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant text-sm">
                {recentOrders.map((order) => (
                  <tr key={order.id}>
                    <td className="py-3 pr-4 font-mono text-xs text-ink">
                      {order.id}
                    </td>
                    <td className="py-3 pr-4 font-medium text-ink">
                      {order.product}
                    </td>
                    <td className="py-3 pr-4 text-variant">
                      {order.destination}
                    </td>
                    <td className="py-3 pr-4 tabular-nums text-ink">
                      {order.amount}
                    </td>
                    <td className="py-3">
                      <span
                        className={cn(
                          "inline-block rounded-pill px-2.5 py-0.5 text-xs font-semibold",
                          STATUS_BADGE[order.status],
                        )}
                      >
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          </section>

          <aside className="flex flex-col gap-4 rounded-card border border-outline-variant bg-surface p-6 shadow-base lg:col-span-4">
            <h2 className="font-display text-2xl text-ink">Subscription</h2>
            <div className="rounded-card border border-primary bg-primary-tint/50 p-4">
              <p className="text-sm font-semibold text-primary">
                {planName} · {formatPrice(planFeeInr)}/mo
              </p>
              <p className="mt-1 text-xs text-variant">
                Next billing: Jan 24, 2027 · {commissionPct} commission rate
                active
              </p>
            </div>
            <Link
              href="/sell"
              className="w-full rounded-full border border-outline-variant py-2.5 text-center text-xs font-semibold text-ink transition-colors hover:border-primary"
            >
              Manage subscription plan
            </Link>
          </aside>
        </div>
        )}

        {/* Catalog Inventory Management */}
        {activeTab === "catalog" && catalogItems.length > 0 && (
          <section className="rounded-card border border-outline-variant bg-surface p-6 shadow-base">
            <h2 className="mb-4 font-display text-2xl text-ink">
              Catalog Inventory ({catalogItems.length})
            </h2>
            <div className="divide-y divide-outline-variant">
              {catalogItems.slice(0, 8).map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div>
                    <p className="text-sm font-semibold text-ink">
                      {item.title}
                    </p>
                    <p className="text-xs text-variant">
                      {item.category ?? "Catalog"} ·{" "}
                      <span className="font-mono">
                        {formatPrice(item.priceInr)}
                      </span>
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        const nextPrice = item.priceInr + 500;
                        const res = await apiFetch<{
                          product: { id: string; priceInr: number };
                        }>(`/api/products/${encodeURIComponent(item.id)}`, {
                          method: "PATCH",
                          body: JSON.stringify({ priceInr: nextPrice }),
                        });
                        setCatalogItems((prev) =>
                          prev.map((x) =>
                            x.id === item.id
                              ? { ...x, priceInr: res.product.priceInr }
                              : x,
                          ),
                        );
                        toast(`Updated price for ${item.title}`);
                      }}
                      className="rounded-input border border-outline-variant px-2.5 py-1 text-xs font-medium text-ink hover:border-primary"
                    >
                      +₹500
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await apiFetch(
                          `/api/products/${encodeURIComponent(item.id)}`,
                          { method: "DELETE" },
                        );
                        setCatalogItems((prev) =>
                          prev.filter((x) => x.id !== item.id),
                        );
                        setActiveProducts((c) => Math.max(0, c - 1));
                        toast(`Removed ${item.title}`);
                      }}
                      className="rounded-input border border-outline-variant px-2.5 py-1 text-xs font-medium text-variant hover:border-error hover:text-error"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Seller-Scoped Promo Coupons */}
        {activeTab === "coupons" && (
        <section className="rounded-card border border-outline-variant bg-surface p-6 shadow-base">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-2xl text-ink">
                Seller Promo Coupons
              </h2>
              <p className="text-xs text-variant">
                Create discount codes that apply exclusively to your selected
                products in a shopper&apos;s cart.
              </p>
            </div>
            <span className="rounded-pill bg-primary-tint px-3 py-1 font-mono text-xs font-semibold text-on-primary-tint">
              {sellerCoupons.length} active
            </span>
          </div>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setCreatingCoupon(true);
              try {
                const res = await apiFetch<{ coupon: SellerCoupon }>(
                  "/api/seller/coupons",
                  {
                    method: "POST",
                    body: JSON.stringify({
                      code: couponCode,
                      discountPercent: Number(couponDiscount),
                      productIds: couponProductIds,
                    }),
                  },
                );
                setSellerCoupons((prev) => [res.coupon, ...prev]);
                setCouponCode("");
                toast(`Coupon ${res.coupon.code} created!`);
              } catch (err) {
                toast(
                  err instanceof Error
                    ? err.message
                    : "Could not create coupon.",
                );
              } finally {
                setCreatingCoupon(false);
              }
            }}
            className="grid grid-cols-1 gap-4 rounded-card border border-outline-variant bg-background/50 p-4 md:grid-cols-12"
          >
            <label className="flex flex-col gap-1 md:col-span-4">
              <span className="text-xs font-semibold text-ink">
                Coupon Code
              </span>
              <input
                type="text"
                required
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                placeholder="e.g. MAKER15"
                className="rounded-input border border-outline-variant bg-surface px-3 py-2 font-mono text-sm uppercase text-ink focus:border-primary focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1 md:col-span-3">
              <span className="text-xs font-semibold text-ink">
                Discount % (5–70)
              </span>
              <input
                type="number"
                min={5}
                max={70}
                required
                value={couponDiscount}
                onChange={(e) => setCouponDiscount(e.target.value)}
                className="rounded-input border border-outline-variant bg-surface px-3 py-2 font-mono text-sm text-ink focus:border-primary focus:outline-none"
              />
            </label>

            <div className="flex flex-col justify-end md:col-span-5">
              <button
                type="submit"
                disabled={creatingCoupon}
                className="w-full rounded-input bg-primary px-4 py-2.5 text-sm font-semibold text-surface transition-colors hover:bg-primary-container disabled:opacity-60"
              >
                {creatingCoupon ? "Creating coupon…" : "Create seller coupon"}
              </button>
            </div>

            {catalogItems.length > 0 && (
              <div className="flex flex-col gap-2 md:col-span-12">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-ink">
                    Eligible Products ({couponProductIds.length} selected)
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setCouponProductIds(
                        couponProductIds.length === catalogItems.length
                          ? []
                          : catalogItems.map((i) => i.id),
                      )
                    }
                    className="font-semibold text-primary hover:underline"
                  >
                    {couponProductIds.length === catalogItems.length
                      ? "Clear all"
                      : "Select all"}
                  </button>
                </div>
                <div className="grid max-h-36 grid-cols-1 gap-1.5 overflow-y-auto rounded-input border border-outline-variant bg-surface p-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {catalogItems.slice(0, 18).map((item) => {
                    const checked = couponProductIds.includes(item.id);
                    return (
                      <label
                        key={item.id}
                        className="flex cursor-pointer items-center gap-2 rounded px-2 py-1 text-xs text-ink hover:bg-seafoam/40"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setCouponProductIds((prev) =>
                              checked
                                ? prev.filter((id) => id !== item.id)
                                : [...prev, item.id],
                            )
                          }
                          className="h-3.5 w-3.5 rounded border-outline-variant accent-primary"
                        />
                        <span className="truncate">{item.title}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}
          </form>

          {sellerCoupons.length > 0 && (
            <div className="mt-4 flex flex-col gap-3">
              <div className="grid grid-cols-3 gap-3 rounded-card border border-outline-variant bg-background/50 p-3 text-center">
                <div>
                  <span className="block text-[11px] text-variant">
                    Total Redemptions
                  </span>
                  <span className="font-mono text-base font-semibold tabular-nums text-ink">
                    {sellerCoupons.reduce(
                      (sum, c) => sum + (c.usesCount ?? 0),
                      0,
                    )}
                  </span>
                </div>
                <div>
                  <span className="block text-[11px] text-variant">
                    Discounts Given
                  </span>
                  <span className="font-mono text-base font-semibold tabular-nums text-ink">
                    {formatPrice(
                      sellerCoupons.reduce(
                        (sum, c) => sum + (c.discountGivenInr ?? 0),
                        0,
                      ),
                    )}
                  </span>
                </div>
                <div>
                  <span className="block text-[11px] text-variant">
                    Coupon Revenue
                  </span>
                  <span className="font-mono text-base font-semibold tabular-nums text-primary">
                    {formatPrice(
                      sellerCoupons.reduce(
                        (sum, c) => sum + (c.revenueInr ?? 0),
                        0,
                      ),
                    )}
                  </span>
                </div>
              </div>

              <div className="divide-y divide-outline-variant">
                {sellerCoupons.map((cpn) => (
                  <div
                    key={cpn.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="flex items-center gap-3">
                      <span className="rounded-input border border-primary/40 bg-primary-tint px-2.5 py-1 font-mono text-xs font-semibold text-on-primary-tint">
                        {cpn.code}
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-ink">
                          {cpn.discountPercent}% off ·{" "}
                          <span className="font-mono text-xs text-primary">
                            {cpn.usesCount ?? 0} uses
                          </span>
                        </p>
                        <p className="text-xs text-variant">
                          {cpn.description} · Revenue{" "}
                          {formatPrice(cpn.revenueInr ?? 0)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard
                            ?.writeText(cpn.code)
                            .catch(() => {});
                          toast(`Copied ${cpn.code}`);
                        }}
                        className="rounded-input border border-outline-variant px-2.5 py-1 text-xs font-medium text-ink hover:border-primary"
                      >
                        Copy
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await apiFetch(
                            `/api/seller/coupons?id=${encodeURIComponent(cpn.id)}`,
                            { method: "DELETE" },
                          );
                          setSellerCoupons((prev) =>
                            prev.filter((x) => x.id !== cpn.id),
                          );
                          toast(`Deleted coupon ${cpn.code}`);
                        }}
                        className="rounded-input border border-outline-variant px-2.5 py-1 text-xs font-medium text-variant hover:border-error hover:text-error"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
        )}
      </main>

      {/* Focused Footer */}
      <footer className="mt-auto bg-ink py-5 text-center text-xs text-white/75">
        <span>Zovia Seller Central · Discover more. Shop smarter.</span>
      </footer>
    </div>
  );
}
