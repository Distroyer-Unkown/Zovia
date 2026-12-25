import type { Metadata } from "next";
import { TwoFactorClient } from "@/sections/TwoFactorClient";

export const metadata: Metadata = {
  title: "Zovia — Two-Factor Authentication",
  description:
    "Verify your 2FA authenticator code or configure recovery codes for your Zovia account.",
};

export default function TwoFactorPage() {
  return <TwoFactorClient />;
}
