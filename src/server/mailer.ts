import nodemailer from "nodemailer";
import type { CurrencyCode } from "@/types";
import { convertFromInr } from "./pricing";

export function isGmailConfigured(): boolean {
  const user = process.env.GMAIL_USER?.trim();
  const pass = process.env.GMAIL_APP_PASSWORD?.replace(/\s+/g, "");
  return Boolean(user && pass);
}

export function isMailerConfigured(): boolean {
  const key = process.env.RESEND_API_KEY;
  return isGmailConfigured() || Boolean(key && !key.includes("your_"));
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function sendViaGmail(params: {
  to: string;
  subject: string;
  html: string;
}): Promise<"sent" | "sandbox"> {
  if (!isGmailConfigured()) return "sandbox";
  const user = process.env.GMAIL_USER!.trim();
  const pass = process.env.GMAIL_APP_PASSWORD!.replace(/\s+/g, "");

  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user, pass },
    });
    await transporter.sendMail({
      from: `Zovia Marketplace <${user}>`,
      to: params.to,
      subject: params.subject,
      html: params.html,
    });
    return "sent";
  } catch {
    return "sandbox";
  }
}

async function sendViaResend(params: {
  to: string;
  subject: string;
  html: string;
  idempotencyKey?: string;
}): Promise<"sent" | "sandbox"> {
  if (isGmailConfigured()) {
    const gmailStatus = await sendViaGmail({
      to: params.to,
      subject: params.subject,
      html: params.html,
    });
    if (gmailStatus === "sent") return "sent";
  }

  const key = process.env.RESEND_API_KEY;
  if (!key || key.includes("your_")) {
    return "sandbox";
  }

  const from =
    process.env.ZOVIA_EMAIL_FROM ?? "Zovia Marketplace <onboarding@resend.dev>";

  const maxAttempts = 3;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const headers: Record<string, string> = {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      };
      if (params.idempotencyKey) {
        headers["Idempotency-Key"] = params.idempotencyKey;
      }

      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers,
        body: JSON.stringify({
          from,
          to: [params.to],
          subject: params.subject,
          html: params.html,
        }),
      });

      if (res.ok) {
        return "sent";
      }

      // Do not retry non-429 4xx client errors
      if (res.status >= 400 && res.status < 500 && res.status !== 429) {
        return "sandbox";
      }

      if (attempt < maxAttempts) {
        const retryAfter = Number(res.headers.get("retry-after"));
        const delayMs =
          !Number.isNaN(retryAfter) && retryAfter > 0
            ? retryAfter * 1000
            : 400 * 2 ** (attempt - 1);
        await sleep(delayMs);
      }
    } catch {
      if (attempt < maxAttempts) {
        await sleep(400 * 2 ** (attempt - 1));
      }
    }
  }

  return "sandbox";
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
    idempotencyKey: `otp-${params.purpose}-${params.to}-${params.code}`,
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
    idempotencyKey: `order-${params.orderId}`,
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

export async function sendWelcomeEmail(params: {
  to: string;
  name: string;
}): Promise<"sent" | "sandbox"> {
  return sendViaResend({
    to: params.to,
    subject: "Welcome to Zovia — Account Confirmed",
    idempotencyKey: `welcome-${params.to}`,
    html: `
      <div style="font-family:system-ui,sans-serif;max-width:520px;margin:0 auto;padding:24px;color:#2c3e50">
        <h2 style="margin:0 0 8px;color:#007a8e">Welcome to Zovia, ${params.name}!</h2>
        <p style="margin:0 0 12px;font-size:14px">Your email and mobile number have been verified and your Zovia account is now active.</p>
        <p style="margin:0;font-size:13px;color:#5c4e4c">Shop verified makers globally in INR, USD, or GBP with Razorpay Buyer Protection.</p>
      </div>
    `,
  });
}

export async function sendLoginConfirmationEmail(params: {
  to: string;
  name: string;
}): Promise<"sent" | "sandbox"> {
  const minuteBucket = Math.floor(Date.now() / 60000);
  return sendViaResend({
    to: params.to,
    subject: "New sign-in to your Zovia account",
    idempotencyKey: `login-${params.to}-${minuteBucket}`,
    html: `
      <div style="font-family:system-ui,sans-serif;max-width:520px;margin:0 auto;padding:24px;color:#2c3e50">
        <h2 style="margin:0 0 8px;color:#007a8e">Sign-in confirmed</h2>
        <p style="margin:0 0 12px;font-size:14px">Hi ${params.name}, you just signed in to your Zovia account at ${new Date().toUTCString()}.</p>
        <p style="margin:0;font-size:13px;color:#5c4e4c">If this wasn't you, please reset your password immediately.</p>
      </div>
    `,
  });
}

export async function sendPriceAlertConfirmationEmail(params: {
  to: string;
  productTitle: string;
  currentPriceInr: number;
}): Promise<"sent" | "sandbox"> {
  return sendViaResend({
    to: params.to,
    subject: `Price-drop alert active: ${params.productTitle}`,
    idempotencyKey: `price-alert-${params.to}-${params.productTitle}`,
    html: `
      <div style="font-family:system-ui,sans-serif;max-width:520px;margin:0 auto;padding:24px;color:#2c3e50">
        <h2 style="margin:0 0 8px;color:#007a8e">Price-drop alert enabled</h2>
        <p style="margin:0 0 12px;font-size:14px">We&apos;ll email you right away if <strong>${params.productTitle}</strong> drops below <strong>₹${params.currentPriceInr.toLocaleString("en-IN")}</strong>.</p>
        <p style="margin:0;font-size:13px;color:#5c4e4c">Zovia Marketplace · Discover more. Shop smarter.</p>
      </div>
    `,
  });
}
