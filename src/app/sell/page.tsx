import type { Metadata } from "next";
import { SellerSubscriptionClient } from "@/sections/SellerSubscriptionClient";

export const metadata: Metadata = {
  title: "Zovia — Seller Subscription Plans",
  description:
    "Scale your brand globally on Zovia with Starter, Growth Pro, and Global Enterprise plans.",
};

export default function SellPage() {
  return <SellerSubscriptionClient />;
}
