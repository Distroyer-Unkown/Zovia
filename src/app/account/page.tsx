import { Suspense } from "react";
import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { PerksDrawer } from "@/components/PerksDrawer";
import { AccountDashboardClient } from "@/sections/AccountDashboardClient";

export const metadata: Metadata = {
  title: "Zovia — Account Dashboard",
  description:
    "Manage your Zovia orders, saved addresses, wishlist, 2FA security, and payment methods.",
};

export default function AccountPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main
        id="main"
        className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 py-6 lg:px-6"
      >
        <Suspense
          fallback={
            <div className="py-12 text-center text-sm text-variant">
              Loading account…
            </div>
          }
        >
          <AccountDashboardClient />
        </Suspense>
      </main>
      <Footer />
      <PerksDrawer />
    </div>
  );
}
