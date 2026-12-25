import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { PerksDrawer } from "@/components/PerksDrawer";
import { ShoppingCartClient } from "@/sections/ShoppingCartClient";

export const metadata: Metadata = {
  title: "Zovia — Shopping Cart",
  description: "Review your Zovia shopping cart, apply coupons, and proceed to checkout.",
};

export default function CartPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main
        id="main"
        className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 py-6 lg:px-6"
      >
        <ShoppingCartClient />
      </main>
      <Footer />
      <PerksDrawer />
    </div>
  );
}
