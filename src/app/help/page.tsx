import { Suspense } from "react";
import type { Metadata } from "next";
import { HelpAndPoliciesClient } from "@/sections/HelpAndPoliciesClient";

export const metadata: Metadata = {
  title: "Zovia — Help Center & Policies",
  description:
    "Find answers on multi-currency pricing, Razorpay refunds, 14-day returns, and Zovia privacy & terms.",
};

export default function HelpPage() {
  return (
    <Suspense
      fallback={
        <div className="py-12 text-center text-sm text-variant">
          Loading Help Center…
        </div>
      }
    >
      <HelpAndPoliciesClient />
    </Suspense>
  );
}
