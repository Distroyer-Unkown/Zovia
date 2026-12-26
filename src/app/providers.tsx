"use client";

import type { ReactNode } from "react";
import { CompareProvider } from "@/lib/compare";
import { CurrencyProvider } from "@/lib/currency";
import { CompareTray } from "@/components/CompareTray";
import { ScrollProgressBar } from "@/components/MotionGraphics";
import { ToastProvider } from "@/components/Toast";

/** App-wide providers: live currency + toasts + compare + scroll progress. */
export function Providers({ children }: { children: ReactNode }) {
  return (
    <CurrencyProvider>
      <ToastProvider>
        <CompareProvider>
          <ScrollProgressBar />
          {children}
          <CompareTray />
        </CompareProvider>
      </ToastProvider>
    </CurrencyProvider>
  );
}
