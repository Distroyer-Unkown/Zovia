import { Suspense } from "react";
import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { PerksDrawer } from "@/components/PerksDrawer";
import { ProductListingClient } from "@/sections/ProductListingClient";

export const metadata: Metadata = {
  title: "Zovia — Product Listing",
  description:
    "Browse verified global makers across Audio & Electronics, Home & Kitchen, and Travel & Footwear.",
};

export default function ProductsPage() {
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
              Loading catalog…
            </div>
          }
        >
          <ProductListingClient />
        </Suspense>
      </main>
      <Footer />
      <PerksDrawer />
    </div>
  );
}
