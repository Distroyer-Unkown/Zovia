"use client";

import { useRouter } from "next/navigation";
import { SPOTLIGHTS } from "@/lib/data";
import { SectionHeading } from "@/components/SectionHeading";
import { SpotlightCard } from "@/components/SpotlightCard";

const SPOTLIGHT_PRODUCT_MAP: Record<string, string> = {
  s1: "/products/cat-3",
  s2: "/products/cat-4",
  s3: "/products/cat-9",
};

/** Atelier spotlights: lead maker plate with two stacked side cards. */
export function Spotlights() {
  const router = useRouter();
  const [lead, ...side] = SPOTLIGHTS;

  function inspectSpotlight(id: string) {
    router.push(SPOTLIGHT_PRODUCT_MAP[id] ?? "/products");
  }

  return (
    <section className="flex flex-col gap-4">
      <SectionHeading
        title="Crafted by independent makers"
        action="View all makers"
        divider
        onAction={() => router.push("/products")}
      />
      <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <SpotlightCard
            item={lead}
            index={0}
            variant="lead"
            onInspect={(s) => inspectSpotlight(s.id)}
          />
        </div>
        <div className="grid grid-cols-2 gap-3 lg:col-span-5 lg:flex lg:flex-col lg:gap-4">
          {side.map((item, i) => (
            <SpotlightCard
              key={item.id}
              item={item}
              index={i + 1}
              onInspect={(s) => inspectSpotlight(s.id)}
              className="flex-1"
            />
          ))}
        </div>
      </div>
    </section>
  );
}
