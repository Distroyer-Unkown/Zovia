import type { Metadata } from "next";
import { SellerDashboardClient } from "@/sections/SellerDashboardClient";

export const metadata: Metadata = {
  title: "Zovia — Seller Dashboard",
  description:
    "Manage your Zovia storefront revenue, orders, inventory, and subscription plan.",
};

export default function SellerDashboardPage() {
  return <SellerDashboardClient />;
}
