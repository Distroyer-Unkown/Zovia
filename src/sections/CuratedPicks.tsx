"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Product } from "@/types";
import { apiFetch, ZOVIA_SYNC_EVENT } from "@/lib/api";
import { ProductCard } from "@/components/ProductCard";
import { SectionHeading } from "@/components/SectionHeading";

/** Curated product row: 4-up, 2-up on tablet, 1-up on mobile. */
export function CuratedPicks() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);

  useEffect(() => {
    function loadAll() {
      apiFetch<{ items: Product[] }>("/api/products?pageSize=4")
        .then((res) => {
          setProducts(Array.isArray(res.items) ? res.items : []);
          setLoaded(true);
        })
        .catch(() => {
          setProducts([]);
          setLoaded(true);
        });

      apiFetch<{ wishlistIds: string[] }>("/api/bootstrap")
        .then((res) => {
          if (Array.isArray(res.wishlistIds)) {
            setWishlistIds(res.wishlistIds);
          }
        })
        .catch(() => {});
    }
    loadAll();
    window.addEventListener(ZOVIA_SYNC_EVENT, loadAll);
    return () => window.removeEventListener(ZOVIA_SYNC_EVENT, loadAll);
  }, []);

  return (
    <section className="flex flex-col gap-4">
      <SectionHeading
        title="Trending across Zovia"
        action="Browse catalog"
        divider
        onAction={() => router.push("/products")}
      />
      {!loaded ? (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="h-72 animate-pulse rounded-card border border-outline-variant/60 bg-surface"
            />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="flex flex-col items-center justify-between gap-4 rounded-card border border-outline-variant/60 bg-surface px-6 py-10 text-center shadow-base sm:flex-row sm:text-left">
          <div>
            <h3 className="font-display text-xl text-ink">
              No seller products listed yet
            </h3>
            <p className="mt-1 text-sm text-variant">
              Be the first verified maker to publish a product on Zovia.
            </p>
          </div>
          <Link
            href="/sell/dashboard"
            className="inline-flex shrink-0 items-center justify-center rounded-full bg-primary px-5 py-2.5 text-xs font-semibold text-surface shadow-base transition-colors hover:bg-primary-container sm:text-sm"
          >
            Add your product →
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 items-stretch gap-3 sm:gap-4 lg:grid-cols-4">
          {products.map((product, i) => (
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
    </section>
  );
}
