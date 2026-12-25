import type { Metadata } from "next";
import { RazorpayPaymentClient } from "@/sections/RazorpayPaymentClient";

export const metadata: Metadata = {
  title: "Zovia — Razorpay Secure Payment",
  description:
    "Pay securely with UPI, Cards, Wallets, or Net Banking via Razorpay.",
};

export default function PaymentPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <RazorpayPaymentClient />
    </div>
  );
}
