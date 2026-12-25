import { Suspense } from "react";
import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { PerksDrawer } from "@/components/PerksDrawer";
import { OrderConfirmationClient } from "@/sections/OrderConfirmationClient";

export const metadata: Metadata = {
  title: "Zovia — Order Confirmation & Tracking",
  description:
    "Track your confirmed Zovia order and view shipment milestones.",
};

export default function OrderConfirmationPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main
        id="main"
        className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 py-8 lg:px-6"
      >
        <Suspense
          fallback={
            <div className="py-12 text-center text-sm text-variant">
              Loading order details…
            </div>
          }
        >
          <OrderConfirmationClient />
        </Suspense>
      </main>
      <Footer />
      <PerksDrawer />
    </div>
  );
}
