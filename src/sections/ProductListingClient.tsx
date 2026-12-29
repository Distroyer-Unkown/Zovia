"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { CatalogCategory, Product, SellerRegion } from "@/types";
import { apiFetch, ZOVIA_SYNC_EVENT } from "@/lib/api";
import { useCurrency } from "@/lib/currency";
import { useQuickView } from "@/lib/quickview";
import { cn } from "@/lib/cn";
import { ProductCard } from "@/components/ProductCard";
import { Search } from "@/components/icons";

type CatalogViewState = "ready" | "loading" | "empty";
type SortOption = "featured" | "price-asc" | "price-desc" | "rating";

const ALL_CATEGORIES: CatalogCategory[] = [
  "Audio & Electronics",
  "Home & Kitchen",
  "Travel & Footwear",
];

const ALL_REGIONS: { value: SellerRegion; label: string }[] = [
  { value: "India", label: "India (Bengaluru, Mumbai, Jaipur)" },
  { value: "UK & US", label: "UK & US International" },
];

const PAGE_SIZE = 6;
const DEFAULT_MAX_PRICE = 19000;
const MIN_PRICE = 2000;
const MAX_PRICE = 25000;

function mapNavTabToCategory(tab: string | null): CatalogCategory[] {
  switch (tab) {
    case "Audio & Tech":
      return ["Audio & Electronics"];
    case "Home & Living":
      return ["Home & Kitchen"];
    case "Travel & Carry":
    case "Footwear":
      return ["Travel & Footwear"];
    default:
      return ALL_CATEGORIES;
  }
}

export function ProductListingClient() {
  const searchParams = useSearchParams();
  const { formatPrice } = useCurrency();
  const { recentlyViewed, openQuickView } = useQuickView();

  const initialCategoryParam = searchParams.get("category");
  const initialQueryParam = searchParams.get("q") ?? "";

  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [viewState, setViewState] = useState<CatalogViewState>("loading");

  useEffect(() => {
    function loadProducts() {
      apiFetch<{ items: Product[] }>("/api/products?pageSize=50")
        .then((data) => {
          setAllProducts(Array.isArray(data.items) ? data.items : []);
          setViewState("ready");
        })
        .catch(() => {
          setAllProducts([]);
          setViewState("ready");
        });
    }
    loadProducts();

    function syncWishlist() {
      apiFetch<{ ids: string[] }>("/api/wishlist")
        .then((res) => {
          if (Array.isArray(res.ids)) setWishlistIds(res.ids);
        })
        .catch(() => {});
    }
    syncWishlist();

    const onSync = () => {
      loadProducts();
      syncWishlist();
    };
    window.addEventListener(ZOVIA_SYNC_EVENT, onSync);
    return () => window.removeEventListener(ZOVIA_SYNC_EVENT, onSync);
  }, []);
  const [searchQuery, setSearchQuery] = useState(initialQueryParam);
  const [selectedCategories, setSelectedCategories] = useState<CatalogCategory[]>(
    () => mapNavTabToCategory(initialCategoryParam),
  );
  const [maxPriceInr, setMaxPriceInr] = useState<number>(DEFAULT_MAX_PRICE);
  const [minRating, setMinRating] = useState<number>(4.5);
  const [selectedRegions, setSelectedRegions] = useState<SellerRegion[]>([
    "India",
    "UK & US",
  ]);
  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const [page, setPage] = useState<number>(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    if (initialCategoryParam) {
      setSelectedCategories(mapNavTabToCategory(initialCategoryParam));
      setPage(1);
    }
  }, [initialCategoryParam]);

  useEffect(() => {
    if (initialQueryParam) {
      setSearchQuery(initialQueryParam);
      setPage(1);
    }
  }, [initialQueryParam]);

  const categoryCounts = useMemo(() => {
    const counts: Record<CatalogCategory, number> = {
      "Audio & Electronics": 0,
      "Home & Kitchen": 0,
      "Travel & Footwear": 0,
    };
    for (const p of allProducts) {
      if (p.category) counts[p.category] += 1;
    }
    return counts;
  }, [allProducts]);

  const filteredProducts = useMemo<Product[]>(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = allProducts.filter((p) => {
      if (
        selectedCategories.length > 0 &&
        p.category &&
        !selectedCategories.includes(p.category)
      ) {
        return false;
      }
      if (p.priceInr > maxPriceInr) return false;
      if (p.rating < minRating) return false;
      if (
        selectedRegions.length > 0 &&
        p.region &&
        !selectedRegions.includes(p.region)
      ) {
        return false;
      }
      if (q) {
        const hay = `${p.title} ${p.maker} ${p.location} ${p.category ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    switch (sortBy) {
      case "price-asc":
        sorted.sort((a, b) => a.priceInr - b.priceInr);
        break;
      case "price-desc":
        sorted.sort((a, b) => b.priceInr - a.priceInr);
        break;
      case "rating":
        sorted.sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
        break;
      default:
        break;
    }
    return sorted;
  }, [
    searchQuery,
    allProducts,
    selectedCategories,
    maxPriceInr,
    minRating,
    selectedRegions,
    sortBy,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredProducts.slice(start, start + PAGE_SIZE);
  }, [filteredProducts, currentPage]);

  const effectiveViewState: CatalogViewState =
    viewState === "ready" && filteredProducts.length === 0 ? "empty" : viewState;

  function toggleCategory(cat: CatalogCategory) {
    setPage(1);
    setViewState("ready");
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat],
    );
  }

  function toggleRegion(region: SellerRegion) {
    setPage(1);
    setViewState("ready");
    setSelectedRegions((prev) =>
      prev.includes(region) ? prev.filter((r) => r !== region) : [...prev, region],
    );
  }

  function resetAllFilters() {
    setSearchQuery("");
    setSelectedCategories(ALL_CATEGORIES);
    setMaxPriceInr(DEFAULT_MAX_PRICE);
    setMinRating(4.5);
    setSelectedRegions(["India", "UK & US"]);
    setSortBy("featured");
    setPage(1);
    setViewState("ready");
  }

  const startIdx =
    filteredProducts.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const endIdx = Math.min(currentPage * PAGE_SIZE, filteredProducts.length);

  return (
    <div className="flex flex-col gap-6">
      {/* Mobile Search */}
      <div className="md:hidden">
        <label className="relative flex items-center">
          <Search className="pointer-events-none absolute left-3.5 h-4.5 w-4.5 text-variant" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
              setViewState("ready");
            }}
            placeholder="Search Zovia..."
            aria-label="Search catalog"
            className="w-full rounded-pill border border-outline-variant bg-surface py-2.5 pl-10 pr-4 text-sm text-ink placeholder:text-variant/80 focus:border-primary focus:outline-none"
          />
        </label>
      </div>

      {/* Top Breadcrumb & State Preview Bar */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-outline-variant/60 pb-4">
        <div>
          <nav
            aria-label="Breadcrumb"
            className="mb-1 text-xs text-variant"
          >
            <Link href="/" className="transition-colors hover:text-primary">
              Home
            </Link>{" "}
            / <span className="font-medium text-ink">All Products</span>
          </nav>
          <h1 className="font-display text-3xl leading-tight text-ink lg:text-4xl">
            Global Marketplace Catalog
          </h1>
        </div>

        <div
          role="group"
          aria-label="Catalog view state"
          className="flex items-center gap-1 rounded-input border border-outline-variant/70 bg-surface p-1 shadow-base"
        >
          <button
            type="button"
            onClick={() => setViewState("ready")}
            className={cn(
              "rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
              effectiveViewState === "ready"
                ? "bg-primary text-surface"
                : "text-variant hover:bg-seafoam/60 hover:text-ink",
            )}
          >
            Results ({filteredProducts.length})
          </button>
          <button
            type="button"
            onClick={() => setViewState("loading")}
            className={cn(
              "rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
              effectiveViewState === "loading"
                ? "bg-primary text-surface"
                : "text-variant hover:bg-seafoam/60 hover:text-ink",
            )}
          >
            Loading
          </button>
          <button
            type="button"
            onClick={() => setViewState("empty")}
            className={cn(
              "rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
              effectiveViewState === "empty"
                ? "bg-primary text-surface"
                : "text-variant hover:bg-seafoam/60 hover:text-ink",
            )}
          >
            Empty
          </button>
        </div>
      </div>

      {/* Mobile Filters Toggle — keeps products immediately visible at top */}
      <div className="flex items-center justify-between gap-3 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileFiltersOpen((v) => !v)}
          aria-expanded={mobileFiltersOpen}
          className="inline-flex items-center gap-2 rounded-full border border-outline-variant bg-surface px-4 py-2 text-xs font-semibold text-ink shadow-base transition-colors hover:border-primary"
        >
          <span>{mobileFiltersOpen ? "Hide Filters" : "Filters & Categories"}</span>
        </button>
        <span className="text-xs text-variant">
          {filteredProducts.length} products
        </span>
      </div>

      {/* Main 12-col Grid */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Filter Sidebar */}
        <aside
          aria-label="Catalog filters"
          className={cn(
            "flex-col gap-5 rounded-card border border-outline-variant/70 bg-surface p-5 shadow-base lg:col-span-3 lg:flex",
            mobileFiltersOpen ? "flex" : "hidden",
          )}
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-medium text-ink">
              Filters
            </h2>
            <button
              type="button"
              onClick={resetAllFilters}
              className="text-xs font-semibold text-primary hover:underline"
            >
              Reset all
            </button>
          </div>

          {/* Category */}
          <div className="flex flex-col gap-2.5 border-t border-outline-variant/60 pt-4">
            <h3 className="text-sm font-semibold text-ink">Category</h3>
            {ALL_CATEGORIES.map((cat) => {
              const checked = selectedCategories.includes(cat);
              return (
                <label
                  key={cat}
                  className="flex cursor-pointer items-center justify-between text-sm text-ink"
                >
                  <span className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleCategory(cat)}
                      className="h-4 w-4 rounded border-outline-variant text-primary accent-primary focus:ring-primary"
                    />
                    <span>{cat}</span>
                  </span>
                  <span className="font-mono text-xs tabular-nums text-variant">
                    {categoryCounts[cat]}
                  </span>
                </label>
              );
            })}
          </div>

          {/* Max price */}
          <div className="flex flex-col gap-2.5 border-t border-outline-variant/60 pt-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-ink">Max price</h3>
              <span className="font-mono text-xs font-medium tabular-nums text-primary">
                Up to {formatPrice(maxPriceInr)}
              </span>
            </div>
            <input
              type="range"
              min={MIN_PRICE}
              max={MAX_PRICE}
              step={500}
              value={maxPriceInr}
              aria-label="Maximum price"
              onChange={(e) => {
                setMaxPriceInr(Number(e.target.value));
                setPage(1);
                setViewState("ready");
              }}
              className="w-full cursor-pointer accent-primary"
            />
            <div className="flex items-center justify-between text-xs tabular-nums text-variant">
              <span>{formatPrice(MIN_PRICE)}</span>
              <span>{formatPrice(MAX_PRICE)}</span>
            </div>
          </div>

          {/* Customer rating */}
          <div className="flex flex-col gap-2.5 border-t border-outline-variant/60 pt-4">
            <h3 className="text-sm font-semibold text-ink">Customer rating</h3>
            {[
              { value: 4.5, label: "4.5 ★ & above" },
              { value: 4.0, label: "4.0 ★ & above" },
            ].map((opt) => (
              <label
                key={opt.value}
                className="flex cursor-pointer items-center gap-2 text-sm text-ink"
              >
                <input
                  type="radio"
                  name="rating"
                  checked={minRating === opt.value}
                  onChange={() => {
                    setMinRating(opt.value);
                    setPage(1);
                    setViewState("ready");
                  }}
                  className="h-4 w-4 border-outline-variant text-primary accent-primary focus:ring-primary"
                />
                <span>{opt.label}</span>
              </label>
            ))}
          </div>

          {/* Seller region */}
          <div className="flex flex-col gap-2.5 border-t border-outline-variant/60 pt-4">
            <h3 className="text-sm font-semibold text-ink">Seller region</h3>
            {ALL_REGIONS.map((reg) => {
              const checked = selectedRegions.includes(reg.value);
              return (
                <label
                  key={reg.value}
                  className="flex cursor-pointer items-center gap-2 text-sm text-ink"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleRegion(reg.value)}
                    className="h-4 w-4 rounded border-outline-variant text-primary accent-primary focus:ring-primary"
                  />
                  <span>{reg.label}</span>
                </label>
              );
            })}
          </div>
        </aside>

        {/* Product Grid Area */}
        <div className="flex flex-col gap-4 lg:col-span-9">
          {/* Sort & Active Filters Bar */}
          <div className="flex flex-col gap-3 rounded-card border border-outline-variant/70 bg-surface px-4 py-3 shadow-base">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <span className="text-sm tabular-nums text-variant">
                Showing{" "}
                <strong className="font-semibold text-ink">
                  {startIdx}–{endIdx}
                </strong>{" "}
                of{" "}
                <strong className="font-semibold text-ink">
                  {filteredProducts.length}
                </strong>{" "}
                verified products
              </span>

              <label className="flex items-center gap-2">
                <span className="text-xs font-medium text-variant">Sort by</span>
                <select
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value as SortOption);
                    setPage(1);
                  }}
                  aria-label="Sort products"
                  className="cursor-pointer rounded-input border border-outline-variant bg-background/60 py-1.5 pl-3 pr-8 text-xs font-medium text-ink focus:border-primary focus:outline-none"
                >
                  <option value="featured">Featured &amp; Relevance</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="rating">Customer Rating</option>
                </select>
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 border-t border-outline-variant/50 pt-2.5">
              <span className="mr-1 text-xs font-medium text-variant">
                Active:
              </span>
              {selectedCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => toggleCategory(cat)}
                  className="inline-flex items-center gap-1 rounded-pill bg-primary-tint px-2.5 py-0.5 text-xs font-medium text-on-primary-tint transition-colors hover:bg-primary/20"
                  title={`Remove ${cat} filter`}
                >
                  {cat}
                  <span aria-hidden>×</span>
                </button>
              ))}
              <span className="inline-flex items-center rounded-pill bg-background px-2.5 py-0.5 text-xs font-medium text-variant">
                {minRating.toFixed(1)} ★ &amp; above
              </span>
              {maxPriceInr < MAX_PRICE && (
                <span className="inline-flex items-center rounded-pill bg-background px-2.5 py-0.5 font-mono text-xs font-medium text-variant">
                  ≤ {formatPrice(maxPriceInr)}
                </span>
              )}
              {searchQuery.trim() && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="inline-flex items-center gap-1 rounded-pill bg-primary-tint px-2.5 py-0.5 text-xs font-medium text-on-primary-tint"
                >
                  “{searchQuery.trim()}” ×
                </button>
              )}
            </div>
          </div>

          {/* Ready Grid */}
          {effectiveViewState === "ready" && (
            <div className="grid grid-cols-2 items-stretch gap-3 sm:gap-4 lg:grid-cols-3">
              {paginatedProducts.map((product, i) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  index={i}
                  showWishlist
                  initialWishlisted={wishlistIds.includes(product.id)}
                />
              ))}
            </div>
          )}

          {/* Loading Skeleton State */}
          {effectiveViewState === "loading" && (
            <div
              aria-label="Loading products"
              className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3"
            >
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="flex flex-col gap-3 rounded-card border border-outline-variant/60 bg-surface p-4 shadow-base"
                >
                  <div className="shimmer aspect-square w-full rounded-input bg-seafoam/60" />
                  <div className="h-3.5 w-24 animate-pulse rounded bg-outline-variant/40" />
                  <div className="h-5 w-3/4 animate-pulse rounded bg-outline-variant/50" />
                  <div className="h-3 w-1/2 animate-pulse rounded bg-outline-variant/30" />
                  <div className="mt-2 h-9 w-full animate-pulse rounded-input bg-outline-variant/40" />
                </div>
              ))}
            </div>
          )}

          {/* Empty State */}
          {effectiveViewState === "empty" && (
            <div className="flex flex-col items-center gap-4 rounded-card border border-outline-variant/70 bg-surface px-6 py-16 text-center shadow-base">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary-tint text-primary">
                <Search className="h-7 w-7" />
              </div>
              <h2 className="font-display text-2xl text-ink">
                {allProducts.length === 0
                  ? "No products listed yet"
                  : "No products match your filters"}
              </h2>
              <p className="max-w-md text-sm leading-relaxed text-variant">
                {allProducts.length === 0
                  ? "Verified sellers haven't added products to the catalog yet. Head to the Seller Dashboard to publish your first listing."
                  : "Try widening your price range or clearing a category filter to see verified listings from our global sellers."}
              </p>
              {allProducts.length === 0 ? (
                <Link
                  href="/sell/dashboard"
                  className="rounded-input bg-primary px-5 py-2.5 text-sm font-semibold text-surface transition-colors hover:bg-primary-container"
                >
                  Add a product as seller
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="rounded-input bg-primary px-5 py-2.5 text-sm font-semibold text-surface transition-colors hover:bg-primary-container"
                >
                  Clear all filters
                </button>
              )}
            </div>
          )}

          {/* Pagination */}
          {effectiveViewState === "ready" && (
            <nav
              aria-label="Pagination"
              className="flex items-center justify-center gap-2 pt-2"
            >
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="rounded-input border border-outline-variant/70 bg-surface px-3.5 py-2 text-xs font-medium text-variant transition-colors hover:border-primary hover:text-ink disabled:cursor-not-allowed disabled:opacity-50"
              >
                Previous
              </button>
              {Array.from({ length: totalPages }).map((_, idx) => {
                const pNum = idx + 1;
                const isCurrent = pNum === currentPage;
                return (
                  <button
                    key={pNum}
                    type="button"
                    aria-current={isCurrent ? "page" : undefined}
                    onClick={() => setPage(pNum)}
                    className={cn(
                      "h-9 w-9 rounded-input text-xs font-medium tabular-nums transition-colors",
                      isCurrent
                        ? "bg-primary text-surface"
                        : "border border-outline-variant/70 bg-surface text-ink hover:border-primary",
                    )}
                  >
                    {pNum}
                  </button>
                );
              })}
              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="rounded-input border border-outline-variant/70 bg-surface px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:border-primary disabled:cursor-not-allowed disabled:opacity-50"
              >
                Next
              </button>
            </nav>
          )}
        </div>
      </div>

      {/* Interactive Recently Viewed Strip */}
      {recentlyViewed.length > 0 && (
        <section className="flex flex-col gap-3 border-t border-outline-variant/60 pt-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl text-ink">
              Recently Viewed ({recentlyViewed.length})
            </h2>
            <span className="text-xs text-variant">
              Tap any item to expand again
            </span>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {recentlyViewed.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => openQuickView(item)}
                className="flex min-w-[210px] shrink-0 items-center gap-3 rounded-card border border-outline-variant bg-surface p-2.5 text-left shadow-base transition-transform hover:-translate-y-0.5 hover:border-primary"
              >
                <img
                  src={item.image}
                  alt={item.imageAlt}
                  className="h-12 w-12 shrink-0 rounded-input object-cover"
                />
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-ink">
                    {item.title}
                  </p>
                  <p className="font-mono text-[11px] text-primary">
                    {formatPrice(item.priceInr)}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
