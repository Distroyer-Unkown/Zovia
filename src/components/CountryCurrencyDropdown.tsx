"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { COUNTRIES, useCurrency } from "@/lib/currency";
import { cn } from "@/lib/cn";
import { Check, ChevronDown } from "./icons";

/**
 * Country / currency selector in the utility bar. Cycles the active currency
 * (INR → USD → GBP) on click; the panel also lets the user jump directly.
 */
export function CountryCurrencyDropdown({
  className,
}: {
  className?: string;
}) {
  const { currency, country, select, next, symbol } = useCurrency();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className={cn("relative", className)}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Change country and currency, currently ${country.region} ${currency}`}
        className="flex h-9 items-center gap-1 rounded-full border border-outline-variant bg-surface px-2 text-[11px] font-medium text-ink transition-colors duration-150 hover:border-primary sm:h-10 sm:gap-1.5 sm:px-3 sm:text-xs"
      >
        <span className="font-mono tabular-nums tracking-tight">
          {country.label}-{symbol} {currency}
        </span>
        <ChevronDown
          className={cn(
            "h-4 w-4 text-variant transition-transform duration-200",
            open && "rotate-180",
          )}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            role="listbox"
            aria-label="Country and currency"
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
            transition={{ duration: 0.16, ease: [0.2, 0, 0, 1] }}
            className="absolute right-0 top-[calc(100%+6px)] z-50 w-44 overflow-hidden rounded-card border border-outline-variant bg-surface p-1.5 shadow-lift"
          >
            {COUNTRIES.map((c) => {
              const active = c.code === currency;
              return (
                <li key={c.code}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={active}
                    onClick={() => {
                      select(c.code);
                      setOpen(false);
                    }}
                    className={cn(
                      "flex w-full items-center justify-between rounded-input px-3 py-2 text-sm transition-colors duration-150",
                      active
                        ? "bg-seafoam text-primary-container"
                        : "text-ink hover:bg-background",
                    )}
                  >
                    <span className="flex items-center gap-2">
                      <span className="font-mono text-[11px] text-variant">
                        {c.label}
                      </span>
                      <span>{c.region}</span>
                    </span>
                    {active && <Check className="h-4 w-4 text-primary" />}
                  </button>
                </li>
              );
            })}
            <li className="mt-1 border-t border-outline-variant px-3 pb-1 pt-2">
              <button
                type="button"
                onClick={() => {
                  next();
                  setOpen(false);
                }}
                className="text-[11px] font-medium uppercase tracking-[0.18em] text-variant hover:text-primary"
              >
                Cycle next currency
              </button>
            </li>
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
