import type { ReactNode } from "react";
import type { DealTag } from "@/types";
import { cn } from "@/lib/cn";
import { Check, Copy } from "./icons";

interface DealBadgeProps {
  tag: DealTag;
  className?: string;
}

/** A single-line pill describing a product's deal. */
export function DealBadge({ tag, className }: DealBadgeProps) {
  switch (tag.kind) {
    case "free-ship":
      return (
        <Badge tone="success" icon={<Check className="h-3 w-3" />} label="Free ship" />
      );
    case "code":
      return (
        <Badge
          tone="seafoam"
          icon={<Copy className="h-3 w-3" />}
          label={`Use ${tag.code}`}
        />
      );
    case "delivery":
      return (
        <Badge
          tone="mist"
          icon={<Check className="h-3 w-3" />}
          label={`${tag.days}-day delivery`}
        />
      );
    case "coupon":
      return (
        <Badge
          tone="success"
          icon={<Copy className="h-3 w-3" />}
          label={`Apply ${tag.code}`}
        />
      );
  }
}

interface BadgeProps {
  tone: "success" | "seafoam" | "mist";
  icon: ReactNode;
  label: string;
  className?: string;
}

function Badge({ tone, icon, label, className }: BadgeProps) {
  const tones: Record<BadgeProps["tone"], string> = {
    success: "bg-success-container text-success",
    seafoam: "bg-seafoam text-primary-container",
    mist: "bg-mist/40 text-primary-container",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-pill px-2 py-0.5 text-[11px] font-medium",
        tones[tone],
        className,
      )}
    >
      {icon}
      <span className="font-mono tabular-nums">{label}</span>
    </span>
  );
}
