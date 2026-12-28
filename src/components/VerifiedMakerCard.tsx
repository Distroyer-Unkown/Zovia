"use client";

import type { Maker } from "@/types";
import { BorderTrail } from "./motion/BorderTrail";
import { useToast } from "./Toast";
import { Check } from "./icons";

interface VerifiedMakerCardProps {
  maker: Maker;
}

/** "Verified maker" trust card: avatar, name, studio, stats, CTA. */
export function VerifiedMakerCard({ maker }: VerifiedMakerCardProps) {
  const { toast } = useToast();
  const initial = maker.name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("");

  return (
    <div className="relative overflow-hidden rounded-card border border-outline-variant/60 bg-surface p-4 shadow-base">
      <BorderTrail size={72} />
      <div className="flex items-center gap-3">
        <div className="relative flex h-12 w-12 flex-none items-center justify-center rounded-full bg-ink text-surface">
          <span className="font-display text-lg">{initial}</span>
          <span
            aria-label="Verified maker"
            className="absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-success text-surface ring-2 ring-surface"
          >
            <Check className="h-3 w-3" />
          </span>
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-ink">{maker.name}</p>
          <p className="truncate text-xs text-variant">{maker.studio}</p>
        </div>
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-input bg-background p-3">
          <dt className="font-mono text-[15px] font-semibold text-success">
            {maker.positive}
          </dt>
          <dd className="mt-0.5 text-[11px] text-variant">positive rating</dd>
        </div>
        <div className="rounded-input bg-background p-3">
          <dt className="font-mono text-[15px] font-semibold text-ink">
            {maker.orders}
          </dt>
          <dd className="mt-0.5 text-[11px] text-variant">lifetime</dd>
        </div>
      </dl>

      <button
        type="button"
        onClick={() => toast(`Opening ${maker.name} storefront…`)}
        className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-input border border-primary/30 py-2 text-sm font-medium text-primary transition-colors duration-150 hover:bg-seafoam"
      >
        Visit storefront →
      </button>
    </div>
  );
}
