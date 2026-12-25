import type { Metadata } from "next";
import { ReturnRequestClient } from "@/sections/ReturnRequestClient";

export const metadata: Metadata = {
  title: "Zovia — Product Return Request",
  description:
    "Submit a 14-day product return request and track doorstep pickup and refund status.",
};

export default function ReturnRequestPage() {
  return <ReturnRequestClient />;
}
