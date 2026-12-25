"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Country, CurrencyCode } from "@/types";

/** Ordered cycle shown by the country/currency dropdown. */
export const COUNTRIES: Country[] = [
  { code: "INR", label: "IN", region: "India" },
  { code: "USD", label: "US", region: "US" },
  { code: "GBP", label: "UK", region: "UK" },
];

interface CurrencyContextValue {
  currency: CurrencyCode;
  country: Country;
  index: number;
  /** Move to the next country/currency in the cycle. */
  next: () => void;
  select: (code: CurrencyCode) => void;
  /** Format a value already expressed in INR into the active currency. */
  formatPrice: (inr: number) => string;
  symbol: string;
}

const CurrencyContext = createContext<CurrencyContextValue | null>(null);

const LOCALE: Record<CurrencyCode, string> = {
  INR: "en-IN",
  USD: "en-US",
  GBP: "en-GB",
};

/** Convert an INR amount into the target currency (illustrative rates). */
function toCurrency(inr: number, currency: CurrencyCode): number {
  switch (currency) {
    case "USD":
      return inr * 0.012;
    case "GBP":
      return inr * 0.0092;
    default:
      return inr;
  }
}

const SYMBOL: Record<CurrencyCode, string> = {
  INR: "₹",
  USD: "$",
  GBP: "£",
};

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [index, setIndex] = useState(0);
  const country = COUNTRIES[index];
  const currency = country.code;

  const next = useCallback(() => {
    setIndex((i) => (i + 1) % COUNTRIES.length);
  }, []);

  const select = useCallback((code: CurrencyCode) => {
    const i = COUNTRIES.findIndex((c) => c.code === code);
    if (i >= 0) setIndex(i);
  }, []);

  const formatPrice = useCallback(
    (inr: number) => {
      const value = toCurrency(inr, currency);
      const digits = currency === "INR" ? 0 : 2;
      return new Intl.NumberFormat(LOCALE[currency], {
        style: "currency",
        currency,
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
      }).format(value);
    },
    [currency],
  );

  const value = useMemo<CurrencyContextValue>(
    () => ({
      currency,
      country,
      index,
      next,
      select,
      formatPrice,
      symbol: SYMBOL[currency],
    }),
    [currency, country, index, next, select, formatPrice],
  );

  return (
    <CurrencyContext.Provider value={value}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency(): CurrencyContextValue {
  const ctx = useContext(CurrencyContext);
  if (!ctx) {
    throw new Error("useCurrency must be used within a CurrencyProvider");
  }
  return ctx;
}
