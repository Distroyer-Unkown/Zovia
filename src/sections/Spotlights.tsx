"use client";

import { SPOTLIGHTS } from "@/lib/data";
import { SectionHeading } from "@/components/SectionHeading";
import { SpotlightCard } from "@/components/SpotlightCard";
import { useToast } from "@/components/Toast";

/** Atelier spotlights: lead maker plate with two stacked side cards. */
export function Spotlights() {
  const { toast } = useToast();
  const [lead, ...side] = SPOTLIGHTS;

  return (
    <section className="flex flex-col gap-4">
      <SectionHeading
        title="Crafted by independent makers"
        action="View all makers"
        divider
        onAction={() => toast("Opening the maker directory")}
      />
      <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <SpotlightCard
            item={lead}
            index={0}
            variant="lead"
            onInspect={(s) => toast(`Inspecting ${s.title}`)}
          />
        </div>
        <div className="flex flex-col gap-4 lg:col-span-5">
          {side.map((item, i) => (
            <SpotlightCard
              key={item.id}
              item={item}
              index={i + 1}
              onInspect={(s) => toast(`Inspecting ${s.title}`)}
              className="flex-1"
            />
          ))}
        </div>
      </div>
    </section>
  );
}
