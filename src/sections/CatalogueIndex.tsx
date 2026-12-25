"use client";

import { useRouter } from "next/navigation";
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

/** Catalogue index: 6-up grid, 3-up tablet, 2-up mobile. */
export function CatalogueIndex() {
  const router = useRouter();

  return (
    <section className="flex flex-col gap-2">
      <SectionHeading
        title="Shop by category"
        action="All categories"
        size="sm"
        onAction={() => router.push("/products")}
      />
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {CATEGORIES.map((category, i) => (
          <CategoryTile
            key={category.id}
            category={category}
            index={i}
            onOpen={(c) =>
              router.push(CATEGORY_ROUTE_MAP[c.name] ?? "/products")
            }
          />
        ))}
      </div>
    </section>
  );
}
