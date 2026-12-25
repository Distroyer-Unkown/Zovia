import type { Metadata } from "next";
import { PasswordResetClient } from "@/sections/PasswordResetClient";

export const metadata: Metadata = {
  title: "Zovia — Reset Password",
  description:
    "Request a password reset code and update your Zovia account credentials.",
};

export default function ResetPasswordPage() {
  return <PasswordResetClient />;
}
