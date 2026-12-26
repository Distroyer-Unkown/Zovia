"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { apiFetch, ZOVIA_SYNC_EVENT } from "@/lib/api";
import { useQuickView } from "@/lib/quickview";
import { cn } from "@/lib/cn";
import { Cart, Storefront } from "./icons";

export function MobileBottomNav() {
  const pathname = usePathname();
  const { openCartDrawer } = useQuickView();
  const [cartCount, setCartCount] = useState<number>(0);

  useEffect(() => {
    function sync() {
      apiFetch<{ cartCount: number }>("/api/bootstrap")
        .then((res) => {
          if (typeof res.cartCount === "number") {
            setCartCount(res.cartCount);
          }
        })
        .catch(() => {});
    }
    sync();
    window.addEventListener(ZOVIA_SYNC_EVENT, sync);
    return () => window.removeEventListener(ZOVIA_SYNC_EVENT, sync);
  }, []);

  const isDiscover = pathname === "/";
  const isShop = pathname.startsWith("/products");
  const isSell = pathname.startsWith("/sell");
  const isAccount =
    pathname.startsWith("/account") || pathname.startsWith("/auth");

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-outline-variant bg-surface/92 backdrop-blur-lg md:hidden"
    >
      <div className="mx-auto grid h-16 max-w-md grid-cols-5 items-center px-1">
        <Link
          href="/"
          className={cn(
            "flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors",
            isDiscover ? "text-primary font-semibold" : "text-variant",
          )}
        >
          <svg
            viewBox="0 0 24 24"
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />
          </svg>
          <span>Discover</span>
        </Link>

        <Link
          href="/products"
          className={cn(
            "flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors",
            isShop ? "text-primary font-semibold" : "text-variant",
          )}
        >
          <svg
            viewBox="0 0 24 24"
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="3" width="7" height="7" rx="1.5" />
            <rect x="14" y="3" width="7" height="7" rx="1.5" />
            <rect x="3" y="14" width="7" height="7" rx="1.5" />
            <rect x="14" y="14" width="7" height="7" rx="1.5" />
          </svg>
          <span>Shop</span>
        </Link>

        <Link
          href="/sell"
          className={cn(
            "flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors",
            isSell ? "text-primary font-semibold" : "text-variant",
          )}
        >
          <Storefront className="h-5 w-5" />
          <span>Sell</span>
        </Link>

        <button
          type="button"
          onClick={openCartDrawer}
          className={cn(
            "relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors",
            pathname.startsWith("/cart")
              ? "text-primary font-semibold"
              : "text-variant",
          )}
        >
          <span className="relative">
            <Cart className="h-5 w-5" />
            {cartCount > 0 && (
              <span className="absolute -right-2 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 font-mono text-[9px] font-bold text-surface">
                {cartCount}
              </span>
            )}
          </span>
          <span>Bag</span>
        </button>

        <Link
          href="/account"
          className={cn(
            "flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors",
            isAccount ? "text-primary font-semibold" : "text-variant",
          )}
        >
          <svg
            viewBox="0 0 24 24"
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="8" r="4" />
            <path d="M4 20c0-3.5 3.6-6 8-6s8 2.5 8 6" />
          </svg>
          <span>Account</span>
        </Link>
      </div>
    </nav>
  );
}
