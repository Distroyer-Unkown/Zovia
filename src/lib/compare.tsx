"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { Product } from "@/types";
import { useToast } from "@/components/Toast";

const STORAGE_KEY = "zovia_compare_products";
const MAX_COMPARE = 4;

interface CompareContextValue {
  items: Product[];
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  isCompared: (id: string) => boolean;
  toggleCompare: (product: Product) => void;
  removeCompare: (id: string) => void;
  clearCompare: () => void;
}

const CompareContext = createContext<CompareContextValue | null>(null);

export function CompareProvider({ children }: { children: ReactNode }) {
  const { toast } = useToast();
  const [items, setItems] = useState<Product[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setItems(parsed.slice(0, MAX_COMPARE));
        }
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const persist = useCallback((next: Product[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }, []);

  const isCompared = useCallback(
    (id: string) => items.some((p) => p.id === id),
    [items],
  );

  const toggleCompare = useCallback(
    (product: Product) => {
      setItems((prev) => {
        const exists = prev.some((p) => p.id === product.id);
        if (exists) {
          const next = prev.filter((p) => p.id !== product.id);
          persist(next);
          toast(`Removed ${product.title} from compare`);
          return next;
        }
        if (prev.length >= MAX_COMPARE) {
          toast(`You can compare up to ${MAX_COMPARE} products at once`);
          return prev;
        }
        const next = [...prev, product];
        persist(next);
        toast(`Added ${product.title} to compare (${next.length}/${MAX_COMPARE})`);
        return next;
      });
    },
    [persist, toast],
  );

  const removeCompare = useCallback(
    (id: string) => {
      setItems((prev) => {
        const next = prev.filter((p) => p.id !== id);
        persist(next);
        if (next.length === 0) setIsOpen(false);
        return next;
      });
    },
    [persist],
  );

  const clearCompare = useCallback(() => {
    setItems([]);
    setIsOpen(false);
    persist([]);
  }, [persist]);

  return (
    <CompareContext.Provider
      value={{
        items,
        isOpen,
        setIsOpen,
        isCompared,
        toggleCompare,
        removeCompare,
        clearCompare,
      }}
    >
      {children}
    </CompareContext.Provider>
  );
}

export function useCompare(): CompareContextValue {
  const ctx = useContext(CompareContext);
  if (!ctx) {
    throw new Error("useCompare must be used inside CompareProvider");
  }
  return ctx;
}
