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
  const [identifier, setIdentifier] = useState("aarav.mehta@zovia-user.in");
  const [newPassword, setNewPassword] = useState("ZoviaSecure#2026");
  const [confirmPassword, setConfirmPassword] = useState("ZoviaSecure#2026");

  const hasMinLen = newPassword.length >= 12;
  const hasSymbolAndNumber =
    /\d/.test(newPassword) && /[^A-Za-z0-9]/.test(newPassword);
  const isStrong = hasMinLen && hasSymbolAndNumber;
  const passwordsMatch = newPassword === confirmPassword;

  async function handleStep1(e: FormEvent) {
    e.preventDefault();
    if (!identifier.trim()) {
      toast("Enter your email or mobile number");
      return;
    }
    try {
      await apiFetch("/api/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({ step: "request", identifier }),
      });
      toast("Reset code sent.");
      setStep(2);
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not send reset code.");
    }
  }

  async function handleStep2(e: FormEvent) {
    e.preventDefault();
    if (!passwordsMatch) {
      toast("Passwords do not match");
      return;
    }
    try {
      await apiFetch("/api/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({
          step: "confirm",
          identifier,
          newPassword,
        }),
      });
      toast("Password updated successfully.");
      setStep(3);
    } catch (err) {
      toast(err instanceof Error ? err.message : "Password update failed.");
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
                { id: 2, label: "2. New Password" },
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
                  onClick={() => setStep(item.id)}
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
                Enter your registered email or mobile number to receive a secure
                reset code.
              </p>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-ink">
                  Email or Mobile
                </span>
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className="rounded-input border border-outline-variant bg-surface px-3 py-2.5 text-sm text-ink focus:border-primary focus:outline-none"
                />
              </label>
              <button
                type="submit"
                className="w-full rounded-input bg-primary py-3 text-sm font-semibold text-surface transition-colors hover:bg-primary-container"
              >
                Send reset code
              </button>
            </form>
          )}

          {/* Step 2: Set New Password */}
          {step === 2 && (
            <form onSubmit={handleStep2} className="flex flex-col gap-4">
              <h1 className="font-display text-2xl text-ink">
                Create a new password
              </h1>
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-ink">
                  New Password
                </span>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="rounded-input border border-outline-variant bg-surface px-3 py-2.5 text-sm text-ink focus:border-primary focus:outline-none"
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
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={cn(
                    "rounded-input border bg-surface px-3 py-2.5 text-sm text-ink focus:outline-none",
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
                className="w-full rounded-input bg-primary py-3 text-sm font-semibold text-surface transition-colors hover:bg-primary-container"
              >
                Update password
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
