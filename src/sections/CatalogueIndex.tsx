"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { Category, Product } from "@/types";
import { apiFetch } from "@/lib/api";
import { CATEGORIES } from "@/lib/data";
import { CategoryTile } from "@/components/CategoryTile";
import { SectionHeading } from "@/components/SectionHeading";

const CATEGORY_ROUTE_MAP: Record<string, string> = {
  Audio: "/products?category=Audio+%26+Tech",
  Wearables: "/products?category=Travel+%26+Carry",
  Kitchen: "/products?category=Home+%26+Living",
  "Home Decor": "/products?category=Home+%26+Living",
  "Travel Gear": "/products?category=Travel+%26+Carry",
  Workspaces: "/products?category=Audio+%26+Tech",
};

function computeCategoryCounts(products: Product[]): Category[] {
  const audio = products.filter(
    (p) =>
      p.category === "Audio & Electronics" ||
      /headphone|speaker/i.test(p.title),
  ).length;
  const wearables = products.filter((p) => /watch/i.test(p.title)).length;
  const kitchen = products.filter((p) => /kettle|bowl/i.test(p.title)).length;
  const decor = products.filter(
    (p) => p.category === "Home & Kitchen" && !/kettle/i.test(p.title),
  ).length;
  const travel = products.filter((p) =>
    /pack|sneaker|duffel/i.test(p.title),
  ).length;
  const workspaces = products.filter((p) =>
    /keyboard|speaker|headphone/i.test(p.title),
  ).length;

  const counts: Record<string, number> = {
    Audio: audio,
    Wearables: wearables,
    Kitchen: kitchen,
    "Home Decor": decor,
    "Travel Gear": travel,
    Workspaces: workspaces,
  };

  return CATEGORIES.map((c) => ({
    ...c,
    items: counts[c.name] ?? c.items,
  }));
}

/** Catalogue index: 6-up grid, 3-up tablet, 2-up mobile. */
export function CatalogueIndex() {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>(CATEGORIES);

  useEffect(() => {
    apiFetch<{ items: Product[] }>("/api/products?pageSize=50")
      .then((res) => {
        if (Array.isArray(res.items) && res.items.length > 0) {
          setCategories(computeCategoryCounts(res.items));
        }
      })
      .catch(() => {});
  }, []);

  return (
    <section className="flex flex-col gap-3">
      <SectionHeading
        title="Shop by category"
        action="All categories"
        size="sm"
        onAction={() => router.push("/products")}
      />
      <div className="flex items-stretch gap-2.5 overflow-x-auto py-1.5 md:grid md:grid-cols-3 md:gap-3 md:overflow-visible md:py-0 lg:grid-cols-6">
        {categories.map((category, i) => (
          <div key={category.id} className="min-w-[140px] shrink-0 md:min-w-0">
            <CategoryTile
              category={category}
              index={i}
              onOpen={(c) =>
                router.push(CATEGORY_ROUTE_MAP[c.name] ?? "/products")
              }
            />
          </div>
        ))}
      </div>
    </section>
  );
}
