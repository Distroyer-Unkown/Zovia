"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { cn } from "@/lib/cn";
import { useToast } from "@/components/Toast";
import { Check } from "@/components/icons";

type ResetStep = 1 | 2 | 3;

export function PasswordResetClient() {
  const { toast } = useToast();

  const [step, setStep] = useState<ResetStep>(1);
  const [identifier, setIdentifier] = useState("");
  const [challengeId, setChallengeId] = useState<string | undefined>(undefined);
  const [code, setCode] = useState("");
  const [sandboxOtpHint, setSandboxOtpHint] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const hasMinLen = newPassword.length >= 12;
  const hasSymbolAndNumber =
    /\d/.test(newPassword) && /[^A-Za-z0-9]/.test(newPassword);
  const isStrong = hasMinLen && hasSymbolAndNumber;
  const passwordsMatch = newPassword === confirmPassword;

  async function requestResetCode() {
    if (!identifier.trim()) {
      toast("Enter your email or mobile number");
      return;
    }
    setSubmitting(true);
    try {
      const res = await apiFetch<{
        sent: boolean;
        challengeId: string;
        emailDelivery: "sent" | "sandbox";
        smsDelivery: "sent" | "sandbox";
        devOtpPreview?: string;
      }>("/api/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({ step: "request", identifier: identifier.trim() }),
      });
      setChallengeId(res.challengeId);
      if (res.devOtpPreview) {
        setSandboxOtpHint(res.devOtpPreview);
        setCode(res.devOtpPreview);
        toast(`Sandbox reset code: ${res.devOtpPreview}`);
      } else {
        setSandboxOtpHint(null);
        setCode("");
        toast("Reset verification code sent.");
      }
      setStep(2);
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not send reset code.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleStep1(e: FormEvent) {
    e.preventDefault();
    await requestResetCode();
  }

  async function handleStep2(e: FormEvent) {
    e.preventDefault();
    if (!/^\d{6}$/.test(code.trim())) {
      toast("Enter the 6-digit verification code.");
      return;
    }
    if (!passwordsMatch) {
      toast("Passwords do not match");
      return;
    }
    setSubmitting(true);
    try {
      await apiFetch("/api/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({
          step: "confirm",
          identifier: identifier.trim(),
          challengeId,
          code: code.trim(),
          newPassword,
        }),
      });
      toast("Password updated successfully.");
      setStep(3);
    } catch (err) {
      toast(err instanceof Error ? err.message : "Password update failed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col justify-between">
      {/* Focused Header */}
      <header className="border-b border-outline-variant bg-surface">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 lg:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <svg
              className="h-8 w-8 text-primary"
              viewBox="0 0 32 32"
              fill="none"
              aria-hidden="true"
            >
              <rect width="32" height="32" rx="8" fill="currentColor" />
              <path
                d="M9 10H23L11 22H23"
                stroke="#FFFFFF"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="font-display text-xl text-ink">Zovia</span>
          </Link>
          <Link
            href="/auth"
            className="text-sm font-semibold text-primary hover:underline"
          >
            Back to sign in
          </Link>
        </div>
      </header>

      {/* Main Card */}
      <main className="flex flex-1 items-center justify-center px-4 py-10">
        <div className="flex w-full max-w-md flex-col gap-6 rounded-card border border-outline-variant bg-surface p-6 shadow-base sm:p-8">
          {/* Step Switcher */}
          <div
            role="tablist"
            aria-label="Password reset steps"
            className="grid grid-cols-3 gap-1 rounded-input border border-outline-variant bg-background/70 p-1"
          >
            {(
              [
                { id: 1, label: "1. Request" },
                { id: 2, label: "2. Verify & Reset" },
                { id: 3, label: "3. Updated" },
              ] as const
            ).map((item) => {
              const active = step === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    if (item.id === 1 || (item.id === 2 && challengeId)) {
                      setStep(item.id);
                    }
                  }}
                  className={cn(
                    "rounded-md py-2 text-xs font-semibold transition-colors",
                    active
                      ? "bg-primary text-surface"
                      : "text-variant hover:text-ink",
                  )}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          {/* Step 1: Forgot Password */}
          {step === 1 && (
            <form onSubmit={handleStep1} className="flex flex-col gap-4">
              <h1 className="font-display text-2xl text-ink">
                Forgot your password?
              </h1>
              <p className="text-xs leading-relaxed text-variant">
                Enter your registered email or mobile number to receive a
                6-digit verification code.
              </p>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-ink">
                  Email or Mobile
                </span>
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="you@example.com or +91 98450 11223"
                  className="rounded-input border border-outline-variant bg-surface px-3 py-2.5 text-sm text-ink placeholder:text-variant/60 focus:border-primary focus:outline-none"
                />
              </label>
              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-input bg-primary py-3 text-sm font-semibold text-surface transition-colors hover:bg-primary-container disabled:opacity-60"
              >
                {submitting ? "Sending code…" : "Send reset code"}
              </button>
            </form>
          )}

          {/* Step 2: Verify Code & Set New Password */}
          {step === 2 && (
            <form onSubmit={handleStep2} className="flex flex-col gap-4">
              <div>
                <h1 className="font-display text-2xl text-ink">
                  Verify code &amp; reset password
                </h1>
                <p className="mt-0.5 text-xs text-variant">
                  Enter the 6-digit code sent for{" "}
                  <span className="font-mono">{identifier}</span>.
                </p>
                {sandboxOtpHint && (
                  <p className="mt-1.5 rounded-input bg-primary-tint px-2.5 py-1.5 font-mono text-[11px] text-on-primary-tint">
                    Sandbox code (delivery fallback) —{" "}
                    <strong>{sandboxOtpHint}</strong>
                  </p>
                )}
              </div>

              <label className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-ink">
                    6-Digit Verification Code
                  </span>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={requestResetCode}
                    className="text-xs font-semibold text-primary hover:underline disabled:opacity-60"
                  >
                    Resend code
                  </button>
                </div>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={code}
                  onChange={(e) =>
                    setCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                  placeholder="6-digit code"
                  className="rounded-input border border-outline-variant bg-surface px-3 py-2.5 font-mono text-sm tracking-widest text-ink placeholder:text-variant/60 focus:border-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-ink">
                  New Password
                </span>
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="12+ chars, number & symbol"
                  className="rounded-input border border-outline-variant bg-surface px-3 py-2.5 text-sm text-ink placeholder:text-variant/60 focus:border-primary focus:outline-none"
                />
                <span
                  className={cn(
                    "text-xs",
                    isStrong ? "text-success" : "text-variant",
                  )}
                >
                  {isStrong
                    ? "Strong password: 12+ chars, symbol & number included"
                    : "Use 12+ characters with a number and symbol"}
                </span>
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-ink">
                  Confirm Password
                </span>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className={cn(
                    "rounded-input border bg-surface px-3 py-2.5 text-sm text-ink placeholder:text-variant/60 focus:outline-none",
                    passwordsMatch
                      ? "border-outline-variant focus:border-primary"
                      : "border-error focus:border-error",
                  )}
                />
                {!passwordsMatch && (
                  <span className="text-xs text-error">
                    Passwords do not match.
                  </span>
                )}
              </label>
              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-input bg-primary py-3 text-sm font-semibold text-surface transition-colors hover:bg-primary-container disabled:opacity-60"
              >
                {submitting ? "Verifying & updating…" : "Verify & update password"}
              </button>
            </form>
          )}

          {/* Step 3: Success */}
          {step === 3 && (
            <div className="flex flex-col items-center gap-4 py-4 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-success-container text-success">
                <Check className="h-7 w-7" />
              </div>
              <h1 className="font-display text-2xl text-ink">
                Password updated
              </h1>
              <p className="text-sm leading-relaxed text-variant">
                Your Zovia password has been reset. You can now sign in with
                your new credentials.
              </p>
              <Link
                href="/auth"
                className="w-full rounded-input bg-primary py-3 text-center text-sm font-semibold text-surface transition-colors hover:bg-primary-container"
              >
                Return to sign in
              </Link>
            </div>
          )}
        </div>
      </main>

      {/* Focused Footer */}
      <footer className="bg-ink py-4 text-center text-xs text-white/75">
        <span>Zovia · Discover more. Shop smarter.</span>
      </footer>
    </div>
  );
}
