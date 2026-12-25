import type { Metadata } from "next";
import { AuthClient } from "@/sections/AuthClient";

export const metadata: Metadata = {
  title: "Zovia — Sign In or Create Account",
  description:
    "Sign in to Zovia, create a new global buyer account, or verify your OTP.",
};

export default function AuthPage() {
  return <AuthClient />;
}
