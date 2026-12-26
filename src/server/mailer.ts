import type { CurrencyCode } from "@/types";
import { convertFromInr } from "./pricing";

export function isMailerConfigured(): boolean {
  const key = process.env.RESEND_API_KEY;
  return Boolean(key && !key.includes("your_"));
}

async function sendViaResend(params: {
  to: string;
  subject: string;
  html: string;
}): Promise<"sent" | "sandbox"> {
  if (!isMailerConfigured()) {
    return "sandbox";
  }

  const from =
    process.env.ZOVIA_EMAIL_FROM ?? "Zovia Marketplace <onboarding@resend.dev>";

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [params.to],
        subject: params.subject,
        html: params.html,
      }),
    });
    return res.ok ? "sent" : "sandbox";
  } catch {
    return "sandbox";
  }
}

export async function sendOtpEmail(params: {
  to: string;
  code: string;
  purpose: "register" | "login-2fa" | "reset-password";
}): Promise<"sent" | "sandbox"> {
  const title =
    params.purpose === "register"
      ? "Verify your Zovia account"
      : params.purpose === "reset-password"
        ? "Reset your Zovia password"
        : "Your Zovia 2FA verification code";

  return sendViaResend({
    to: params.to,
    subject: `${title} — ${params.code}`,
    html: `
      <div style="font-family:system-ui,sans-serif;max-width:480px;margin:0 auto;padding:24px;color:#2c3e50">
        <h2 style="margin:0 0 8px;color:#007a8e">${title}</h2>
        <p style="margin:0 0 16px;font-size:14px;color:#5c4e4c">Use this 6-digit verification code within 5 minutes:</p>
        <div style="font-family:monospace;font-size:28px;font-weight:700;letter-spacing:6px;padding:14px 20px;background:#e8f5f2;color:#004e5c;border-radius:8px;text-align:center">${params.code}</div>
      </div>
    `,
  });
}

export async function sendOrderConfirmationEmail(params: {
  to: string;
  orderId: string;
  totalInr: number;
  currency: CurrencyCode;
  awb?: string;
}): Promise<"sent" | "sandbox"> {
  const amount = convertFromInr(params.totalInr, params.currency);
  return sendViaResend({
    to: params.to,
    subject: `Order #${params.orderId} confirmed — Zovia`,
    html: `
      <div style="font-family:system-ui,sans-serif;max-width:520px;margin:0 auto;padding:24px;color:#2c3e50">
        <h2 style="margin:0 0 8px;color:#007a8e">Thank you for your Zovia order!</h2>
        <p style="margin:0 0 12px;font-size:14px">Order <strong>#${params.orderId}</strong> is confirmed.</p>
        <p style="margin:0 0 12px;font-size:14px">Total Paid: <strong>${params.currency} ${amount}</strong></p>
        ${params.awb ? `<p style="margin:0;font-size:13px;color:#5c4e4c">Tracking AWB: <code>${params.awb}</code></p>` : ""}
      </div>
    `,
  });
}
