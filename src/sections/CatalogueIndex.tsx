"use client";

import { CATEGORIES } from "@/lib/data";
import { CategoryTile } from "@/components/CategoryTile";
import { SectionHeading } from "@/components/SectionHeading";
import { useToast } from "@/components/Toast";

/** Catalogue index: 6-up grid, 3-up tablet, 2-up mobile. */
export function CatalogueIndex() {
  const { toast } = useToast();

  return (
    <section className="flex flex-col gap-2">
      <SectionHeading
        title="Shop by category"
        action="All categories"
        size="sm"
        onAction={() => toast("Opening all categories")}
      />
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {CATEGORIES.map((category, i) => (
          <CategoryTile
            key={category.id}
            category={category}
            index={i}
            onOpen={(c) => toast(`Opening ${c.name}`)}
          />
        ))}
      </div>
    </section>
  );
}
