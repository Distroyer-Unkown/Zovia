import type { ComponentType, SVGProps } from "react";
import type { Guarantee } from "@/types";
import { cn } from "@/lib/cn";
import { Globe, Returns, Shield } from "./icons";

const ICONS: Record<Guarantee["icon"], ComponentType<SVGProps<SVGSVGElement>>> = {
  shield: Shield,
  globe: Globe,
  returns: Returns,
};

interface GuaranteeRowProps {
  guarantee: Guarantee;
  className?: string;
}

/** One row of the Zovia Guarantees card: icon, title, and a detail line. */
export function GuaranteeRow({ guarantee, className }: GuaranteeRowProps) {
  const Icon = ICONS[guarantee.icon];
  return (
    <div
      className={cn(
        "flex items-start gap-3 rounded-card px-3 py-3 transition-colors duration-150 hover:bg-seafoam/50",
        className,
      )}
    >
      <span className="flex h-10 w-10 flex-none items-center justify-center rounded-full bg-seafoam text-primary-container">
        <Icon className="h-5 w-5" />
      </span>
      <div className="min-w-0">
        <p className="text-sm font-semibold text-ink">{guarantee.title}</p>
        <p className="text-xs leading-relaxed text-variant">{guarantee.detail}</p>
      </div>
    </div>
  );
}
