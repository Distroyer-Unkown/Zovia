"use client";

import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { apiFetch, emitZoviaSync } from "@/lib/api";
import { useCurrency } from "@/lib/currency";
import { cn } from "@/lib/cn";
import { Price } from "@/components/Price";
import { useToast } from "@/components/Toast";
import { Card, Heart, Shield, Shipping } from "@/components/icons";

type AccountTab = "orders" | "profile" | "wishlist" | "security" | "payments";

interface WishlistItem {
  id: string;
  title: string;
  priceInr: number;
  image: string;
  imageAlt: string;
}

interface AddressItem {
  id: string;
  label: string;
  street: string;
  city: string;
  postalCode: string;
  country: string;
  phone: string;
  isDefault: boolean;
}

interface LatestOrder {
  id: string;
  status: string;
  summary: string;
  totalInr: number;
}

function isValidTab(t: string | null): t is AccountTab {
  return (
    t === "orders" ||
    t === "profile" ||
    t === "wishlist" ||
    t === "security" ||
    t === "payments"
  );
}

export function AccountDashboardClient() {
  const router = useRouter();
  const { toast } = useToast();
  const { formatPrice } = useCurrency();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");

  const [tab, setTab] = useState<AccountTab>(() =>
    isValidTab(tabParam) ? tabParam : "orders",
  );
  const [profile, setProfile] = useState({
    name: "Loading…",
    email: "",
  });
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([]);
  const [movingWishlistId, setMovingWishlistId] = useState<string | null>(null);
  const [addresses, setAddresses] = useState<AddressItem[]>([]);
  const [showAddAddr, setShowAddAddr] = useState(false);
  const [addrLabel, setAddrLabel] = useState("");
  const [addrStreet, setAddrStreet] = useState("");
  const [addrCity, setAddrCity] = useState("");
  const [addrPostal, setAddrPostal] = useState("");
  const [addrCountry, setAddrCountry] = useState("India");
  const [addrPhone, setAddrPhone] = useState("");
  const [latestOrder, setLatestOrder] = useState<LatestOrder | null>(null);

  useEffect(() => {
    if (isValidTab(tabParam)) {
      setTab(tabParam);
    }
  }, [tabParam]);

  useEffect(() => {
    apiFetch<{
      items: Array<{
        id: string;
        title: string;
        priceInr: number;
        image: string;
        imageAlt: string;
      }>;
    }>("/api/wishlist")
      .then((res) => {
        if (Array.isArray(res.items)) {
          setWishlistItems(res.items);
        }
      })
      .catch(() => {});

    apiFetch<{
      orders: Array<{
        id: string;
        status: string;
        totalInr: number;
        items: Array<{ title: string }>;
      }>;
    }>("/api/orders")
      .then((res) => {
        const first = res.orders?.[0];
        if (first) {
          setLatestOrder({
            id: first.id,
            status: first.status.replace("_", " "),
            summary:
              first.items.length > 1
                ? `${first.items[0].title} + ${first.items.length - 1} more`
                : first.items[0]?.title ?? "Zovia Order",
            totalInr: first.totalInr,
          });
        } else {
          setLatestOrder(null);
        }
      })
      .catch(() => {});

    apiFetch<{
      user: { name: string; email: string } | null;
    }>("/api/auth/session")
      .then((res) => {
        if (res.user) {
          setProfile({ name: res.user.name, email: res.user.email });
        } else {
          setProfile({
            name: "Guest",
            email: "Not signed in",
          });
        }
      })
      .catch(() => {});

    apiFetch<{ addresses: AddressItem[] }>("/api/addresses")
      .then((res) => {
        if (Array.isArray(res.addresses)) {
          setAddresses(res.addresses);
        }
      })
      .catch(() => {});
  }, []);

  async function handleAddAddress(e: FormEvent) {
    e.preventDefault();
    try {
      const res = await apiFetch<{ addresses: typeof addresses }>(
        "/api/addresses",
        {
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
        },
      );
      setAddresses(res.addresses);
      setShowAddAddr(false);
      setAddrLabel("");
      setAddrStreet("");
      setAddrCity("");
      setAddrPostal("");
      setAddrPhone("");
      toast("Address saved");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not save address");
    }
  }

  const navItems: {
    id: AccountTab;
    label: string;
    icon: typeof Shipping;
  }[] = [
    { id: "orders", label: "Orders & Returns", icon: Shipping },
    { id: "profile", label: "Profile & Addresses", icon: Shield },
    {
      id: "wishlist",
      label: `Wishlist (${wishlistItems.length})`,
      icon: Heart,
    },
    { id: "security", label: "Security & 2FA", icon: Shield },
    { id: "payments", label: "Payment Settings", icon: Card },
  ];

  return (
    <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
      {/* Account Sidebar */}
      <aside className="flex flex-col gap-4 rounded-card border border-outline-variant bg-surface p-4 shadow-base lg:col-span-3">
        <div className="flex items-center gap-3 border-b border-outline-variant pb-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary font-display text-xl text-surface">
            {profile.name
              .split(/\s+/)
              .slice(0, 2)
              .map((p) => p[0]?.toUpperCase() ?? "")
              .join("") || "AM"}
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-sm font-semibold text-ink">
              {profile.name}
            </h1>
            <p className="truncate text-xs text-variant">{profile.email}</p>
          </div>
        </div>

        <nav aria-label="Account sections" className="flex flex-col gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={cn(
                  "flex items-center gap-2.5 rounded-input px-3 py-2.5 text-left text-sm font-medium transition-colors",
                  active
                    ? "bg-primary-tint text-primary"
                    : "text-variant hover:bg-seafoam/50 hover:text-ink",
                )}
              >
                <Icon className="h-4.5 w-4.5 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-outline-variant pt-3">
          <button
            type="button"
            onClick={async () => {
              await apiFetch("/api/auth/session", { method: "DELETE" }).catch(
                () => {},
              );
              try {
                sessionStorage.removeItem("zovia_header_cache");
              } catch {
                // ignore
              }
              emitZoviaSync();
              router.push("/auth");
            }}
            className="block px-3 py-1.5 text-left text-xs font-medium text-variant transition-colors hover:text-primary"
          >
            Sign out / Switch account →
          </button>
        </div>
      </aside>

      {/* Main Panel */}
      <div className="flex flex-col gap-6 lg:col-span-9">
        {/* Orders */}
        {tab === "orders" && (
          <section className="flex flex-col gap-4 rounded-card border border-outline-variant bg-surface p-6 shadow-base">
            <h2 className="font-display text-2xl text-ink">Your Orders</h2>
            {latestOrder ? (
              <article className="flex flex-col justify-between gap-4 rounded-card border border-outline-variant p-4 sm:flex-row sm:items-center">
                <div className="flex items-center gap-4">
                  <Link
                    href="/products/cat-1"
                    className="relative h-16 w-16 shrink-0 overflow-hidden rounded-input bg-seafoam/40"
                  >
                    <Image
                      src="/images/product-headphones.svg"
                      alt="SoundCraft ANC Studio Headphones"
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </Link>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs text-variant">
                        #{latestOrder.id}
                      </span>
                      <span className="rounded-pill bg-primary-tint px-2 py-0.5 text-[11px] font-semibold capitalize text-primary">
                        {latestOrder.status}
                      </span>
                    </div>
                    <p className="mt-0.5 text-sm font-semibold text-ink">
                      {latestOrder.summary}
                    </p>
                    <p className="text-xs tabular-nums text-variant">
                      {formatPrice(latestOrder.totalInr)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <Link
                    href={`/orders/confirmation?orderId=${encodeURIComponent(latestOrder.id)}`}
                    className="rounded-input bg-primary px-3.5 py-2 text-xs font-semibold text-surface transition-colors hover:bg-primary-container"
                  >
                    Track order
                  </Link>
                  <Link
                    href="/orders/return"
                    className="rounded-input border border-outline-variant px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:border-primary"
                  >
                    Return
                  </Link>
                </div>
              </article>
            ) : (
              <div className="flex flex-col items-start gap-3 rounded-card border border-dashed border-outline-variant p-6">
                <p className="text-sm text-variant">
                  You haven&apos;t placed any orders yet.
                </p>
                <Link
                  href="/products"
                  className="rounded-input bg-primary px-4 py-2 text-xs font-semibold text-surface transition-colors hover:bg-primary-container"
                >
                  Browse global catalog
                </Link>
              </div>
            )}
          </section>
        )}

        {/* Profile & Addresses */}
        {tab === "profile" && (
          <section className="flex flex-col gap-4 rounded-card border border-outline-variant bg-surface p-6 shadow-base">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-2xl text-ink">
                Profile &amp; Saved Addresses
              </h2>
              <button
                type="button"
                onClick={() => setShowAddAddr((prev) => !prev)}
                className="rounded-input bg-primary px-3.5 py-2 text-xs font-semibold text-surface transition-colors hover:bg-primary-container"
              >
                {showAddAddr ? "Cancel" : "+ Add new address"}
              </button>
            </div>

            {showAddAddr && (
              <form
                onSubmit={handleAddAddress}
                className="grid grid-cols-1 gap-3 rounded-card border border-primary/40 bg-background/60 p-4 sm:grid-cols-2"
              >
                <input
                  type="text"
                  required
                  value={addrLabel}
                  onChange={(e) => setAddrLabel(e.target.value)}
                  placeholder="Label (e.g. Aarav Mehta (Office))"
                  className="rounded-input border border-outline-variant bg-surface px-3 py-2 text-xs text-ink"
                />
                <input
                  type="text"
                  required
                  value={addrPhone}
                  onChange={(e) => setAddrPhone(e.target.value)}
                  placeholder="Phone (e.g. +91 98450 11223)"
                  className="rounded-input border border-outline-variant bg-surface px-3 py-2 font-mono text-xs text-ink"
                />
                <input
                  type="text"
                  required
                  value={addrStreet}
                  onChange={(e) => setAddrStreet(e.target.value)}
                  placeholder="Street address"
                  className="rounded-input border border-outline-variant bg-surface px-3 py-2 text-xs text-ink sm:col-span-2"
                />
                <input
                  type="text"
                  required
                  value={addrCity}
                  onChange={(e) => setAddrCity(e.target.value)}
                  placeholder="City"
                  className="rounded-input border border-outline-variant bg-surface px-3 py-2 text-xs text-ink"
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={addrPostal}
                    onChange={(e) => setAddrPostal(e.target.value)}
                    placeholder="PIN / ZIP"
                    className="w-1/2 rounded-input border border-outline-variant bg-surface px-3 py-2 font-mono text-xs text-ink"
                  />
                  <input
                    type="text"
                    required
                    value={addrCountry}
                    onChange={(e) => setAddrCountry(e.target.value)}
                    placeholder="Country"
                    className="w-1/2 rounded-input border border-outline-variant bg-surface px-3 py-2 text-xs text-ink"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-input bg-primary py-2 text-xs font-semibold text-surface hover:bg-primary-container sm:col-span-2"
                >
                  Save Address
                </button>
              </form>
            )}

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {addresses.length === 0 && (
                <p className="text-sm text-variant md:col-span-2">
                  No saved addresses yet. Click &ldquo;+ Add new address&rdquo; to save a delivery address.
                </p>
              )}
              {addresses.map((addr) => (
                <div
                  key={addr.id}
                  className={cn(
                    "flex flex-col justify-between gap-3 rounded-card border p-4",
                    addr.isDefault
                      ? "border-primary bg-primary-tint/20"
                      : "border-outline-variant",
                  )}
                >
                  <div>
                    <span
                      className={cn(
                        "text-xs font-semibold",
                        addr.isDefault ? "text-primary" : "text-variant",
                      )}
                    >
                      {addr.isDefault ? `Default · ${addr.country}` : addr.country}
                    </span>
                    <p className="mt-1 text-sm font-semibold text-ink">
                      {addr.label}
                    </p>
                    <p className="text-xs text-variant">
                      {addr.street}, {addr.city} {addr.postalCode}
                    </p>
                    <p className="mt-0.5 font-mono text-xs text-variant">
                      {addr.phone}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 border-t border-outline-variant/60 pt-2.5 text-xs">
                    {!addr.isDefault && (
                      <button
                        type="button"
                        onClick={async () => {
                          const res = await apiFetch<{
                            addresses: typeof addresses;
                          }>("/api/addresses", {
                            method: "PATCH",
                            body: JSON.stringify({ addressId: addr.id }),
                          });
                          setAddresses(res.addresses);
                          toast("Default address updated");
                        }}
                        className="font-semibold text-primary hover:underline"
                      >
                        Set default
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={async () => {
                        const res = await apiFetch<{
                          addresses: typeof addresses;
                        }>(
                          `/api/addresses?addressId=${encodeURIComponent(addr.id)}`,
                          { method: "DELETE" },
                        );
                        setAddresses(res.addresses);
                        toast("Address removed");
                      }}
                      className="font-medium text-variant hover:text-error"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Wishlist */}
        {tab === "wishlist" && (
          <section className="flex flex-col gap-4 rounded-card border border-outline-variant bg-surface p-6 shadow-base">
            <h2 className="font-display text-2xl text-ink">
              Saved Wishlist ({wishlistItems.length})
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {wishlistItems.map((item) => (
                <article
                  key={item.id}
                  className="flex items-center gap-3.5 rounded-card border border-outline-variant p-4"
                >
                  <Link
                    href={`/products/${item.id}`}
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
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/products/${item.id}`}
                      className="block truncate text-sm font-semibold text-ink hover:text-primary"
                    >
                      {item.title}
                    </Link>
                    <Price
                      inr={item.priceInr}
                      className="text-xs text-variant"
                    />
                  </div>
                  <button
                    type="button"
                    disabled={movingWishlistId === item.id}
                    onClick={async () => {
                      setMovingWishlistId(item.id);
                      try {
                        await apiFetch("/api/cart", {
                          method: "POST",
                          body: JSON.stringify({ productId: item.id, qty: 1 }),
                        });
                        await apiFetch("/api/wishlist", {
                          method: "POST",
                          body: JSON.stringify({ productId: item.id }),
                        });
                        setWishlistItems((prev) =>
                          prev.filter((w) => w.id !== item.id),
                        );
                        emitZoviaSync();
                        toast(`Moved ${item.title} to cart`);
                        router.push("/cart");
                      } catch (err) {
                        toast(
                          err instanceof Error
                            ? err.message
                            : "Could not move item to cart",
                        );
                        setMovingWishlistId(null);
                      }
                    }}
                    className="shrink-0 rounded-input bg-primary px-3 py-2 text-xs font-semibold text-surface transition-colors hover:bg-primary-container disabled:opacity-60"
                  >
                    {movingWishlistId === item.id ? "Moving…" : "Move to cart"}
                  </button>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* Security */}
        {tab === "security" && (
          <section className="flex flex-col gap-4 rounded-card border border-outline-variant bg-surface p-6 shadow-base">
            <h2 className="font-display text-2xl text-ink">
              Security &amp; Two-Factor Auth
            </h2>
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-card border border-success bg-success-container/40 p-4">
              <div>
                <p className="text-sm font-semibold text-ink">
                  Authenticator 2FA Active
                </p>
                <p className="text-xs text-variant">
                  Protects sign-ins, payouts, and address edits
                </p>
              </div>
              <Link
                href="/auth/2fa"
                className="rounded-input border border-outline-variant bg-surface px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:border-primary"
              >
                Manage 2FA
              </Link>
            </div>
          </section>
        )}

        {/* Payment Settings */}
        {tab === "payments" && (
          <section className="flex flex-col gap-4 rounded-card border border-outline-variant bg-surface p-6 shadow-base">
            <h2 className="font-display text-2xl text-ink">
              Saved Payment Methods
            </h2>
            <div className="flex items-center justify-between gap-4 rounded-card border border-outline-variant p-4">
              <div>
                <p className="text-sm font-semibold text-ink">
                  Razorpay UPI · aarav@okhdfcbank
                </p>
                <p className="text-xs text-variant">
                  Primary instant checkout method
                </p>
              </div>
              <span className="rounded-pill bg-primary-tint px-2.5 py-1 text-xs font-semibold text-primary">
                Default
              </span>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
