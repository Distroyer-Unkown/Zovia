"use client";

import { useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiFetch, emitZoviaSync } from "@/lib/api";
import { cn } from "@/lib/cn";
import { useToast } from "@/components/Toast";

type AuthMode = "login" | "register" | "otp";

const REGISTERED_EMAIL = "aarav.mehta@zovia-user.in";
const REGISTERED_PHONE = "+91 98450 11223";

export function AuthClient() {
  const router = useRouter();
  const { toast } = useToast();

  const [mode, setMode] = useState<AuthMode>("login");
  const [challengeId, setChallengeId] = useState<string | undefined>(undefined);

  // Login state
  const [loginIdentifier, setLoginIdentifier] = useState(REGISTERED_EMAIL);
  const [loginPassword, setLoginPassword] = useState("ZoviaUser#2026");

  // Register state
  const [fullName, setFullName] = useState("Aarav Mehta");
  const [regEmail, setRegEmail] = useState(REGISTERED_EMAIL);
  const [regPhone, setRegPhone] = useState(REGISTERED_PHONE);
  const [regPassword, setRegPassword] = useState("ZoviaSecure#2026");

  // OTP state
  const [otp, setOtp] = useState<string[]>(["", "", "", "", "", ""]);
  const [sandboxOtpHint, setSandboxOtpHint] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);

  const isDuplicateEmail =
    regEmail.trim().toLowerCase() === REGISTERED_EMAIL;
  const isDuplicatePhone = regPhone.trim() === REGISTERED_PHONE;
  const hasDuplicate = isDuplicateEmail || isDuplicatePhone;

  async function handleRegisterSubmit(e: FormEvent) {
    e.preventDefault();
    if (hasDuplicate) {
      toast("Account already exists — sign in or reset your password.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await apiFetch<{
        challengeId: string;
        emailDelivery: "sent" | "sandbox";
        smsDelivery: "sent" | "sandbox";
        devOtpPreview?: string;
      }>("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({
          name: fullName,
          email: regEmail,
          phone: regPhone,
          password: regPassword,
        }),
      });
      setChallengeId(res.challengeId);
      if (res.devOtpPreview) {
        setSandboxOtpHint(res.devOtpPreview);
        setOtp(res.devOtpPreview.split(""));
        toast(`Sandbox OTP: ${res.devOtpPreview}`);
      } else {
        setSandboxOtpHint(null);
        setOtp(["", "", "", "", "", ""]);
        toast(`Verification OTP sent to ${regEmail}`);
      }
      setMode("otp");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Registration failed.");
    } finally {
      setSubmitting(false);
    }
  }

  function handleOtpChange(index: number, value: string) {
    const digit = value.replace(/\D/g, "").slice(-1);
    const next = [...otp];
    next[index] = digit;
    setOtp(next);
    if (digit && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  }

  function handleOtpKeyDown(index: number, e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  }

  return (
    <div className="flex min-h-screen flex-col justify-between">
      {/* Focused Auth Header */}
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
            href="/"
            className="text-sm font-semibold text-primary hover:underline"
          >
            Back to store
          </Link>
        </div>
      </header>

      {/* Main Card */}
      <main className="flex flex-1 items-center justify-center px-4 py-10">
        <div className="flex w-full max-w-md flex-col gap-6 rounded-card border border-outline-variant bg-surface p-6 shadow-base sm:p-8">
          {/* Mode Switcher */}
          <div
            role="tablist"
            aria-label="Authentication mode"
            className="grid grid-cols-3 gap-1 rounded-input border border-outline-variant bg-background/70 p-1"
          >
            {(
              [
                { id: "login", label: "Sign In" },
                { id: "register", label: "Register" },
                { id: "otp", label: "OTP Verify" },
              ] as const
            ).map((tab) => {
              const active = mode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setMode(tab.id)}
                  className={cn(
                    "rounded-md py-2 text-xs font-semibold transition-colors",
                    active
                      ? "bg-primary text-surface"
                      : "text-variant hover:text-ink",
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Login Form */}
          {mode === "login" && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  const res = await apiFetch<{
                    requiresTwoFactor: boolean;
                    challengeId?: string;
                  }>("/api/auth/login", {
                    method: "POST",
                    body: JSON.stringify({
                      identifier: loginIdentifier,
                      password: loginPassword,
                    }),
                  });
                  if (res.requiresTwoFactor) {
                    toast("2FA verification required.");
                    router.push(
                      res.challengeId
                        ? `/auth/2fa?challengeId=${encodeURIComponent(res.challengeId)}`
                        : "/auth/2fa",
                    );
                  } else {
                    try {
                      sessionStorage.removeItem("zovia_header_cache");
                    } catch {
                      // ignore
                    }
                    emitZoviaSync();
                    toast("Signed in to Zovia.");
                    router.push("/account");
                  }
                } catch (err) {
                  toast(
                    err instanceof Error ? err.message : "Invalid credentials.",
                  );
                }
              }}
              className="flex flex-col gap-4"
            >
              <div>
                <h1 className="font-display text-2xl text-ink">
                  Welcome back to Zovia
                </h1>
                <p className="mt-0.5 text-xs text-variant">
                  Sign in with your email or registered mobile number.
                </p>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-ink">
                  Email or Mobile Number
                </span>
                <input
                  type="text"
                  value={loginIdentifier}
                  onChange={(e) => setLoginIdentifier(e.target.value)}
                  className="rounded-input border border-outline-variant bg-surface px-3 py-2.5 text-sm text-ink focus:border-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-ink">
                    Password
                  </span>
                  <Link
                    href="/auth/reset-password"
                    className="text-xs font-medium text-primary hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>
                <input
                  type="password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="rounded-input border border-outline-variant bg-surface px-3 py-2.5 text-sm text-ink focus:border-primary focus:outline-none"
                />
              </label>

              <button
                type="submit"
                className="w-full rounded-input bg-primary py-3 text-center text-sm font-semibold text-surface transition-colors hover:bg-primary-container"
              >
                Sign in &amp; verify 2FA
              </button>
            </form>
          )}

          {/* Register Form */}
          {mode === "register" && (
            <form
              onSubmit={handleRegisterSubmit}
              className="flex flex-col gap-4"
            >
              <div>
                <h1 className="font-display text-2xl text-ink">
                  Create your Zovia account
                </h1>
                <p className="mt-0.5 text-xs text-variant">
                  Shop globally in INR, USD, or GBP with buyer protection.
                </p>
              </div>

              {hasDuplicate && (
                <div
                  role="alert"
                  className="rounded-input bg-error-container p-3.5 text-xs text-error"
                >
                  <strong className="block font-semibold">
                    Account already exists
                  </strong>
                  <span>
                    This email or mobile number (+91 98450 11223) is already
                    registered.{" "}
                    <button
                      type="button"
                      onClick={() => setMode("login")}
                      className="font-semibold underline"
                    >
                      Sign in instead
                    </button>{" "}
                    or{" "}
                    <Link
                      href="/auth/reset-password"
                      className="font-semibold underline"
                    >
                      reset password
                    </Link>
                    .
                  </span>
                </div>
              )}

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-ink">
                  Full Name
                </span>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="rounded-input border border-outline-variant bg-surface px-3 py-2.5 text-sm text-ink focus:border-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-ink">
                  Email Address
                </span>
                <input
                  type="email"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  aria-invalid={isDuplicateEmail}
                  className={cn(
                    "rounded-input border bg-surface px-3 py-2.5 text-sm text-ink focus:outline-none",
                    isDuplicateEmail
                      ? "border-error focus:border-error"
                      : "border-outline-variant focus:border-primary",
                  )}
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-ink">
                  Mobile Number
                </span>
                <input
                  type="tel"
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  aria-invalid={isDuplicatePhone}
                  className={cn(
                    "rounded-input border bg-surface px-3 py-2.5 font-mono text-sm text-ink focus:outline-none",
                    isDuplicatePhone
                      ? "border-error focus:border-error"
                      : "border-outline-variant focus:border-primary",
                  )}
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-ink">
                  Password (12+ chars, number &amp; symbol)
                </span>
                <input
                  type="password"
                  required
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  className="rounded-input border border-outline-variant bg-surface px-3 py-2.5 text-sm text-ink focus:border-primary focus:outline-none"
                />
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-input bg-primary py-3 text-sm font-semibold text-surface transition-colors hover:bg-primary-container disabled:opacity-60"
              >
                {submitting ? "Sending OTP…" : "Send verification OTP"}
              </button>
            </form>
          )}

          {/* OTP Verification State */}
          {mode === "otp" && (
            <div className="flex flex-col gap-4">
              <div>
                <h1 className="font-display text-2xl text-ink">
                  Verify Email &amp; Mobile OTP
                </h1>
                <p className="mt-0.5 text-xs text-variant">
                  Enter the 6-digit code sent to{" "}
                  <span className="font-mono">{regPhone}</span> and{" "}
                  <span className="font-mono">{regEmail}</span>.
                </p>
                {sandboxOtpHint && (
                  <p className="mt-1.5 rounded-input bg-primary-tint px-2.5 py-1.5 font-mono text-[11px] text-on-primary-tint">
                    Sandbox mode (no email/SMS key set) — OTP:{" "}
                    <strong>{sandboxOtpHint}</strong>
                  </p>
                )}
              </div>

              <div className="grid grid-cols-6 gap-2">
                {otp.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => {
                      otpRefs.current[idx] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    aria-label={`OTP digit ${idx + 1}`}
                    onChange={(e) => handleOtpChange(idx, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                    className="rounded-input border border-outline-variant bg-surface py-3 text-center font-mono text-lg font-semibold text-ink focus:border-primary focus:outline-none"
                  />
                ))}
              </div>

              <div className="flex items-center justify-between text-xs text-variant">
                <span className="tabular-nums">Expires in 01:42</span>
                <button
                  type="button"
                  onClick={() => toast("New 6-digit OTP sent.")}
                  className="font-semibold text-primary hover:underline"
                >
                  Resend OTP
                </button>
              </div>

              <button
                type="button"
                onClick={async () => {
                  try {
                    const res = await apiFetch<{
                      user: { name: string };
                    }>("/api/auth/verify-otp", {
                      method: "POST",
                      body: JSON.stringify({
                        challengeId,
                        identifier: regEmail,
                        code: otp.join(""),
                      }),
                    });
                    try {
                      sessionStorage.removeItem("zovia_header_cache");
                    } catch {
                      // ignore
                    }
                    emitZoviaSync();
                    toast(`Signed in as ${res.user.name}`);
                    router.push("/account");
                  } catch (err) {
                    toast(
                      err instanceof Error
                        ? err.message
                        : "OTP verification failed.",
                    );
                  }
                }}
                className="w-full rounded-input bg-primary py-3 text-center text-sm font-semibold text-surface transition-colors hover:bg-primary-container"
              >
                Verify &amp; continue
              </button>
            </div>
          )}
        </div>
      </main>

      {/* Focused Footer */}
      <footer className="bg-ink py-4 text-center text-xs text-white/75">
        <span>
          Zovia · Discover more. Shop smarter. ·{" "}
          <Link href="/" className="underline hover:text-white">
            Privacy &amp; Terms
          </Link>
        </span>
      </footer>
    </div>
  );
}
