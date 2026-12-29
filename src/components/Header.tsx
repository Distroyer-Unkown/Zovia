"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { apiFetch, ZOVIA_SYNC_EVENT } from "@/lib/api";
import { useQuickView } from "@/lib/quickview";
import { cn } from "@/lib/cn";
import { SearchBar } from "./SearchBar";
import { CountryCurrencyDropdown } from "./CountryCurrencyDropdown";
import { ThemeToggleSlider } from "./ThemeToggleSlider";
import { Cart, Heart } from "./icons";

const HEADER_LINKS = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/products" },
  { label: "Collections", href: "/#categories" },
  { label: "Sell", href: "/sell" },
  { label: "Support", href: "/help" },
] as const;

export function Header() {
  const { openCartDrawer } = useQuickView();
  const pathname = usePathname();
  const router = useRouter();
  const [cartCount, setCartCount] = useState<number | null>(null);
  const [wishlistCount, setWishlistCount] = useState<number | null>(null);
  const [userName, setUserName] = useState("Aarav");
  const [searchOpen, setSearchOpen] = useState(false);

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
          if (d.userName) setUserName(d.userName);
          try {
            sessionStorage.setItem(
              "zovia_header_cache",
              JSON.stringify({
                cartCount: d.cartCount,
                wishlistCount: d.wishlistCount,
                userName: d.userName,
              }),
            );
          } catch {
            // ignore storage errors
          }
        })
        .catch(() => {});
    }

    syncCounts();
    window.addEventListener(ZOVIA_SYNC_EVENT, syncCounts);
    return () => window.removeEventListener(ZOVIA_SYNC_EVENT, syncCounts);
  }, []);

  useEffect(() => {
    setSearchOpen(false);
  }, [pathname]);

  function isActiveLink(href: string) {
    if (href === "/") return pathname === "/";
    if (href.startsWith("/#")) return false;
    return pathname.startsWith(href);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-outline-variant/60 bg-surface">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 lg:px-6">
        {/* Left: Minimalist ZOVIA Wordmark */}
        <Link
          href="/"
          aria-label="Zovia home"
          className="group flex shrink-0 items-center gap-2"
        >
          <span className="font-display text-[1.35rem] font-medium leading-none tracking-[0.14em] text-ink transition-opacity group-hover:opacity-80">
            ZOVIA
          </span>
        </Link>

        {/* Center: Clean single-row navigation */}
        <nav
          aria-label="Primary"
          className="hidden items-center gap-7 md:flex lg:gap-9"
        >
          {HEADER_LINKS.map((item) => {
            const active = isActiveLink(item.href);
            return (
              <Link
                key={item.label}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "text-sm transition-colors duration-150",
                  active
                    ? "font-semibold text-ink"
                    : "font-normal text-variant hover:text-ink",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right: Minimal icon cluster */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            aria-label={searchOpen ? "Close search" : "Open search"}
            aria-expanded={searchOpen}
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-full text-ink transition-colors duration-150 hover:bg-seafoam/60",
              searchOpen && "bg-primary-tint text-primary",
            )}
          >
            <SearchIcon />
          </button>

          <ThemeToggleSlider />

          <CountryCurrencyDropdown className="shrink-0" />

          <WishlistButton
            label={`Wishlist, ${wishlistCount ?? 0} items`}
            badge={wishlistCount === null ? "·" : String(wishlistCount)}
          >
            <Heart className="h-[19px] w-[19px]" />
          </WishlistButton>

          <Link
            href="/account"
            aria-label={`Your account, ${userName}`}
            className="hidden h-9 w-9 items-center justify-center rounded-full text-ink transition-colors duration-150 hover:bg-seafoam/60 sm:flex"
          >
            <UserIcon />
          </Link>

          <button
            type="button"
            onClick={openCartDrawer}
            aria-label={`Shopping cart, ${cartCount ?? 0} items`}
            className="relative flex h-9 w-9 items-center justify-center rounded-full text-ink transition-colors duration-150 hover:bg-seafoam/60"
          >
            <Cart className="h-[19px] w-[19px]" />
            <span
              aria-hidden
              className="absolute -right-0.5 -top-0.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-primary px-1 font-mono text-[10px] font-semibold leading-none text-surface tabular-nums"
            >
              {cartCount === null ? "·" : cartCount}
            </span>
          </button>
        </div>
      </div>

      {/* Expandable minimalist search bar */}
      <AnimatePresence initial={false}>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.16, ease: [0.2, 0, 0, 1] }}
            className="overflow-hidden border-t border-outline-variant/50 bg-surface"
          >
            <div className="mx-auto max-w-2xl px-4 py-2.5">
              <SearchBar
                onSearch={(q) => {
                  setSearchOpen(false);
                  router.push(
                    q ? `/products?q=${encodeURIComponent(q)}` : "/products",
                  );
                }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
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
      className="relative flex h-9 w-9 items-center justify-center rounded-full text-ink transition-colors duration-150 hover:bg-seafoam/60"
    >
      {children}
      <span
        aria-hidden
        className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 font-mono text-[9px] font-semibold leading-none text-surface"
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
      className="h-[19px] w-[19px]"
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

function UserIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-[19px] w-[19px]"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20c0-3.5 3.6-6 8-6s8 2.5 8 6" />
    </svg>
  );
}
