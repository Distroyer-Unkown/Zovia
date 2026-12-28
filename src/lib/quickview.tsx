"use client";

import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";
import type { Product } from "@/types";

interface QuickViewContextValue {
  quickViewProduct: Product | null;
  openQuickView: (product: Product) => void;
  closeQuickView: () => void;
  cartDrawerOpen: boolean;
  openCartDrawer: () => void;
  closeCartDrawer: () => void;
  couponModalOpen: boolean;
  openCouponModal: () => void;
  closeCouponModal: () => void;
}

const QuickViewContext = createContext<QuickViewContextValue | null>(null);

export function QuickViewProvider({ children }: { children: ReactNode }) {
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(
    null,
  );
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [couponModalOpen, setCouponModalOpen] = useState(false);

  const openQuickView = useCallback((product: Product) => {
    setQuickViewProduct(product);
  }, []);

  const closeQuickView = useCallback(() => {
    setQuickViewProduct(null);
  }, []);

  const openCartDrawer = useCallback(() => {
    setCartDrawerOpen(true);
  }, []);

  const closeCartDrawer = useCallback(() => {
    setCartDrawerOpen(false);
  }, []);

  const openCouponModal = useCallback(() => {
    setCouponModalOpen(true);
  }, []);

  const closeCouponModal = useCallback(() => {
    setCouponModalOpen(false);
  }, []);

  return (
    <QuickViewContext.Provider
      value={{
        quickViewProduct,
        openQuickView,
        closeQuickView,
        cartDrawerOpen,
        openCartDrawer,
        closeCartDrawer,
        couponModalOpen,
        openCouponModal,
        closeCouponModal,
      }}
    >
      {children}
    </QuickViewContext.Provider>
  );
}

export function useQuickView(): QuickViewContextValue {
  const ctx = useContext(QuickViewContext);
  if (!ctx) {
    throw new Error("useQuickView must be used inside QuickViewProvider");
  }
  return ctx;
}
