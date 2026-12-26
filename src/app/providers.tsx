"use client";

import type { ReactNode } from "react";
import { CurrencyProvider } from "@/lib/currency";
import { ScrollProgressBar } from "@/components/MotionGraphics";
import { ToastProvider } from "@/components/Toast";

/** App-wide providers: live currency + toasts + scroll progress. */
export function Providers({ children }: { children: ReactNode }) {
  return (
    <CurrencyProvider>
      <ToastProvider>
        <ScrollProgressBar />
        {children}
      </ToastProvider>
    </CurrencyProvider>
  );
}
