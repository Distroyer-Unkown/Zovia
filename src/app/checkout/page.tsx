import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { CheckoutClient } from "@/sections/CheckoutClient";

export const metadata: Metadata = {
  title: "Zovia — Checkout",
  description: "Complete your Zovia order with delivery address, shipping speed, and Razorpay payment.",
};

export default function CheckoutPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <CheckoutClient />
      <Footer />
    </div>
  );
}
