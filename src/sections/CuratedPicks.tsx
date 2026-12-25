"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch, ZOVIA_SYNC_EVENT } from "@/lib/api";
import { PRODUCTS } from "@/lib/data";
import { ProductCard } from "@/components/ProductCard";
import { SectionHeading } from "@/components/SectionHeading";

/** Curated product row: 4-up, 2-up on tablet, 1-up on mobile. */
export function CuratedPicks() {
  const router = useRouter();
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);

  useEffect(() => {
    function syncWishlist() {
      apiFetch<{ wishlistIds: string[] }>("/api/bootstrap")
        .then((res) => {
          if (Array.isArray(res.wishlistIds)) {
            setWishlistIds(res.wishlistIds);
          }
        })
        .catch(() => {});
    }
    syncWishlist();
    window.addEventListener(ZOVIA_SYNC_EVENT, syncWishlist);
    return () => window.removeEventListener(ZOVIA_SYNC_EVENT, syncWishlist);
  }, []);

  return (
    <section className="flex flex-col gap-4">
      <SectionHeading
        title="Trending across Zovia"
        action="Browse catalog"
        divider
        onAction={() => router.push("/products")}
      />
      <div className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {PRODUCTS.map((product, i) => (
          <ProductCard
            key={product.id}
            product={product}
            index={i}
            showWishlist
            initialWishlisted={wishlistIds.includes(product.id)}
          />
        ))}
      </div>
    </section>
  );
}
