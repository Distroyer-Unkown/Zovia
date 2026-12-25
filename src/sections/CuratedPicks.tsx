"use client";

import { PRODUCTS } from "@/lib/data";
import { ProductCard } from "@/components/ProductCard";
import { SectionHeading } from "@/components/SectionHeading";
import { useToast } from "@/components/Toast";

/** Curated product row: 4-up, 2-up on tablet, 1-up on mobile. */
export function CuratedPicks() {
  const { toast } = useToast();

  return (
    <section className="flex flex-col gap-4">
      <SectionHeading
        title="Trending across Zovia"
        action="Browse catalog"
        divider
        onAction={() => toast("Opening the full catalog")}
      />
      <div className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {PRODUCTS.map((product, i) => (
          <ProductCard
            key={product.id}
            product={product}
            index={i}
            onAddToCart={(p) => toast(`${p.title} added to cart`)}
          />
        ))}
      </div>
    </section>
  );
}
