"use client";

import type { ReactNode } from "react";
import { CurrencyProvider } from "@/lib/currency";
import { ToastProvider } from "@/components/Toast";

/** App-wide providers: live currency + toasts. */
export function Providers({ children }: { children: ReactNode }) {
  return (
    <CurrencyProvider>
      <ToastProvider>{children}</ToastProvider>
    </CurrencyProvider>
  );
}
