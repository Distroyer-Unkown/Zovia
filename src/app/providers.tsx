"use client";

import type { ReactNode } from "react";
import { CompareProvider } from "@/lib/compare";
import { CurrencyProvider } from "@/lib/currency";
import { QuickViewProvider } from "@/lib/quickview";
import { CartDrawer } from "@/components/CartDrawer";
import { CompareTray } from "@/components/CompareTray";
import { ScrollProgressBar } from "@/components/MotionGraphics";
import { QuickViewModal } from "@/components/QuickViewModal";
import { ToastProvider } from "@/components/Toast";

/** App-wide providers: live currency + toasts + compare + quickview + scroll progress. */
export function Providers({ children }: { children: ReactNode }) {
  return (
    <CurrencyProvider>
      <ToastProvider>
        <CompareProvider>
          <QuickViewProvider>
            <ScrollProgressBar />
            {children}
            <CompareTray />
            <QuickViewModal />
            <CartDrawer />
          </QuickViewProvider>
        </CompareProvider>
      </ToastProvider>
    </CurrencyProvider>
  );
}
