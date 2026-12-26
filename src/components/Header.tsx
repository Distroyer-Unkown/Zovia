"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { apiFetch, ZOVIA_SYNC_EVENT } from "@/lib/api";
import { NAV_TABS } from "@/lib/data";
import { useQuickView } from "@/lib/quickview";
import { cn } from "@/lib/cn";
import { useToast } from "./Toast";
import { SearchBar } from "./SearchBar";
import { CountryCurrencyDropdown } from "./CountryCurrencyDropdown";
import { ThemeToggleSlider } from "./ThemeToggleSlider";
import { Cart, Heart, Offer, Storefront } from "./icons";

export function Header() {
  const { toast } = useToast();
  const { openCartDrawer } = useQuickView();
  const pathname = usePathname();
  const router = useRouter();
  const active = pathname.startsWith("/products") ? "All Products" : "Discover";
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [cartCount, setCartCount] = useState<number | null>(null);
  const [wishlistCount, setWishlistCount] = useState<number | null>(null);
  const [userName, setUserName] = useState("Aarav");
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  useEffect(() => {
    try {
      const cached = sessionStorage.getItem("zovia_header_cache");
      if (cached) {
        const parsed = JSON.parse(cached) as {
          cartCount?: number;
          wishlistCount?: number;
          userName?: string;
        };
        if (typeof parsed.cartCount === "number") setCartCount(parsed.cartCount);
        if (typeof parsed.wishlistCount === "number")
          setWishlistCount(parsed.wishlistCount);
        if (parsed.userName) setUserName(parsed.userName);
      }
    } catch {
      // ignore storage errors
    }

    function syncCounts() {
      apiFetch<{
        cartCount: number;
        wishlistCount: number;
        userName: string;
      }>("/api/bootstrap")
        .then((d) => {
          setCartCount(d.cartCount);
          setWishlistCount(d.wishlistCount);
          setUserName(d.userName);
          try {
            sessionStorage.setItem("zovia_header_cache", JSON.stringify(d));
          } catch {
            // ignore
          }
        })
        .catch(() => {});
    }
    syncCounts();
    window.addEventListener(ZOVIA_SYNC_EVENT, syncCounts);
    return () => window.removeEventListener(ZOVIA_SYNC_EVENT, syncCounts);
  }, []);

  const navigateTab = useCallback(
    (tab: string) => {
      if (tab === "Discover") {
        router.push("/");
      } else if (tab === "All Products") {
        router.push("/products");
      } else {
        router.push(`/products?category=${encodeURIComponent(tab)}`);
      }
    },
    [router],
  );

  const onTabKeyDown = useCallback(
    (e: KeyboardEvent, idx: number) => {
      const len = NAV_TABS.length;
      let target = -1;
      if (e.key === "ArrowRight") target = (idx + 1) % len;
      else if (e.key === "ArrowLeft") target = (idx - 1 + len) % len;
      else if (e.key === "Home") target = 0;
      else if (e.key === "End") target = len - 1;
      else return;
      e.preventDefault();
      tabRefs.current[target]?.focus();
      navigateTab(NAV_TABS[target]);
    },
    [navigateTab],
  );

  return (
    <header className="sticky top-0 z-40 border-b border-outline-variant bg-surface">
      {/* ---- Top utility bar ---- */}
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 lg:gap-6 lg:px-6">
        {/* Wordmark */}
        <Link
          href="/"
          aria-label="Zovia home"
          className="flex shrink-0 items-center gap-2"
        >
          <svg
            viewBox="0 0 32 32"
            className="h-7 w-7 text-primary"
            fill="none"
            aria-hidden="true"
          >
            <rect width="32" height="32" rx="6" fill="currentColor" />
            <path
              d="M9 10H23L11 22H23"
              stroke="var(--color-surface)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="font-display text-[1.5rem] leading-none tracking-[0.04em] text-ink">
            ZOVIA
          </span>
        </Link>

        {/* Right cluster */}
        <div className="ml-auto flex min-w-0 flex-1 items-center justify-end gap-1.5 sm:gap-2.5">
          <SearchBar
            className="hidden w-full max-w-xs md:flex lg:max-w-sm"
            onSearch={(q) =>
              router.push(q ? `/products?q=${encodeURIComponent(q)}` : "/products")
            }
          />

          {/* Mobile search icon */}
          <button
            type="button"
            aria-label="Open search"
            aria-expanded={mobileSearchOpen}
            onClick={() => setMobileSearchOpen((prev) => !prev)}
            className="flex h-10 w-10 items-center justify-center rounded-full text-ink hover:bg-seafoam/60 md:hidden"
          >
            <SearchIcon />
          </button>

          <ThemeToggleSlider />

          <CountryCurrencyDropdown className="hidden shrink-0 sm:block" />

          {/* User */}
          <Link
            href="/account"
            aria-label={`Your account, ${userName}`}
            className="hidden h-11 items-center gap-2 rounded-pill border border-transparent px-1.5 text-left transition-colors duration-150 hover:border-outline-variant sm:flex"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-sm font-semibold text-surface">
              {userName[0]?.toUpperCase() ?? "A"}
            </span>
            <span className="hidden text-sm font-medium text-ink lg:block">
              {userName}
            </span>
          </Link>

          {/* Wishlist */}
          <WishlistButton
            label={`Wishlist, ${wishlistCount ?? 0} items`}
            badge={wishlistCount === null ? "·" : String(wishlistCount)}
          >
            <Heart className="h-5 w-5" />
          </WishlistButton>

          {/* Cart — opens instant slide-over drawer */}
          <button
            type="button"
            onClick={openCartDrawer}
            aria-label={`Shopping cart, ${cartCount ?? 0} items`}
            className="relative inline-flex items-center gap-1.5 rounded-input bg-primary-tint px-3 py-2 text-on-primary-tint transition-colors duration-150 hover:bg-primary/15"
          >
            <Cart className="h-5 w-5" />
            <span className="text-sm font-semibold tabular-nums">
              {cartCount === null ? "·" : cartCount}
            </span>
          </button>
        </div>
      </div>

      {/* ---- Mobile expandable search ---- */}
      {mobileSearchOpen && (
        <div className="border-t border-outline-variant/60 bg-surface px-4 py-2.5 md:hidden">
          <SearchBar
            onSearch={(q) => {
              setMobileSearchOpen(false);
              router.push(
                q ? `/products?q=${encodeURIComponent(q)}` : "/products",
              );
            }}
          />
        </div>
      )}

      {/* ---- Nav tabs ---- */}
      <nav
        aria-label="Primary"
        className="border-t border-outline-variant/60 bg-surface/95 backdrop-blur"
      >
        <div className="mx-auto flex h-11 max-w-7xl items-center gap-2 px-4 lg:px-6">
          <div
            role="tablist"
            aria-label="Shop sections"
            className="flex h-full flex-1 items-center gap-6 overflow-x-auto"
          >
            {NAV_TABS.map((tab, i) => {
              const isActive = tab === active;
              return (
                <button
                  key={tab}
                  ref={(el) => {
                    tabRefs.current[i] = el;
                  }}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => navigateTab(tab)}
                  onKeyDown={(e) => onTabKeyDown(e, i)}
                  className={cn(
                    "relative h-full whitespace-nowrap text-sm transition-colors duration-150",
                    isActive ? "font-semibold text-primary" : "text-variant hover:text-ink",
                  )}
                >
                  {tab}
                  {/* Teal underline */}
                  <span
                    aria-hidden
                    className={cn(
                      "absolute inset-x-0 -bottom-px h-0.5 transition-all duration-200 ease-[var(--ease-surface)]",
                      isActive ? "bg-primary opacity-100" : "bg-transparent opacity-0",
                    )}
                  />
                </button>
              );
            })}
          </div>

          {/* Right-aligned coupons + sell */}
          <div className="hidden shrink-0 items-center gap-6 pl-4 md:flex">
            <button
              type="button"
              onClick={() => toast("2 active coupons — codes land with your next drop.")}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary underline-offset-4 hover:underline"
            >
              <Offer className="h-[18px] w-[18px]" />
              Coupons (2)
            </button>
            <Link
              href="/sell"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary underline-offset-4 hover:underline"
            >
              <Storefront className="h-[18px] w-[18px]" />
              Sell on Zovia
            </Link>
          </div>
        </div>
      </nav>
    </header>
  );
}

function WishlistButton({
  label,
  badge,
  children,
}: {
  label: string;
  badge: string;
  children: ReactNode;
}) {
  return (
    <Link
      href="/account?tab=wishlist"
      aria-label={label}
      className="relative flex h-10 w-10 items-center justify-center rounded-full text-ink transition-colors duration-150 hover:bg-seafoam/60"
    >
      {children}
      <span
        aria-hidden
        className="absolute -right-0.5 -top-0.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-primary px-1 font-mono text-[10px] font-semibold leading-none text-surface"
      >
        {badge}
      </span>
    </Link>
  );
}

function SearchIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.2-3.2" />
    </svg>
  );
}
