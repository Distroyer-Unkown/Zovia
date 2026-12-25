"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiFetch, emitZoviaSync } from "@/lib/api";
import { cn } from "@/lib/cn";
import { useToast } from "@/components/Toast";
import { Copy, Shield } from "@/components/icons";

type TwoFactorTab = "verify" | "setup";

const RECOVERY_CODES = [
  "ZOV-8841-KA",
  "ZOV-1930-MP",
  "ZOV-4429-TR",
  "ZOV-7712-QX",
];

function QrCodeSvg() {
  return (
    <svg
      viewBox="0 0 48 48"
      className="h-16 w-16 text-ink"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="6" y="6" width="14" height="14" rx="2" />
      <rect x="10" y="10" width="6" height="6" fill="currentColor" stroke="none" />
      <rect x="28" y="6" width="14" height="14" rx="2" />
      <rect x="32" y="10" width="6" height="6" fill="currentColor" stroke="none" />
      <rect x="6" y="28" width="14" height="14" rx="2" />
      <rect x="10" y="32" width="6" height="6" fill="currentColor" stroke="none" />
      <path d="M28 28h5v5h-5zM37 28h5v5h-5zM28 37h5v5h-5zM37 37h5v5h-5z" />
    </svg>
  );
}

export function TwoFactorClient() {
  const router = useRouter();
  const { toast } = useToast();

  const [tab, setTab] = useState<TwoFactorTab>("verify");
  const [code, setCode] = useState<string[]>(["7", "3", "9", "0", "4", "2"]);
  const [activated, setActivated] = useState(false);
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  function handleCodeChange(index: number, value: string) {
    const digit = value.replace(/\D/g, "").slice(-1);
    const next = [...code];
    next[index] = digit;
    setCode(next);
    if (digit && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  }

  function handleKeyDown(index: number, e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace" && !code[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  }

  function copySetupKey() {
    navigator.clipboard?.writeText("ZOVIA-9K4M-2PL8-XQ71");
    toast("Setup key copied to clipboard");
  }

  return (
    <div className="flex min-h-screen flex-col justify-between">
      {/* Focused Security Header */}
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
            <span className="font-display text-xl text-ink">
              Zovia Security
            </span>
          </Link>
          <Link
            href="/account"
            className="text-sm font-semibold text-primary hover:underline"
          >
            Account settings
          </Link>
        </div>
      </header>

      {/* Main Card */}
      <main className="flex flex-1 items-center justify-center px-4 py-10">
        <div className="flex w-full max-w-lg flex-col gap-6 rounded-card border border-outline-variant bg-surface p-6 shadow-base sm:p-8">
          {/* Tab Switcher */}
          <div
            role="tablist"
            aria-label="Two-factor authentication mode"
            className="grid grid-cols-2 gap-1 rounded-input border border-outline-variant bg-background/70 p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tab === "verify"}
              onClick={() => setTab("verify")}
              className={cn(
                "rounded-md py-2 text-xs font-semibold transition-colors",
                tab === "verify"
                  ? "bg-primary text-surface"
                  : "text-variant hover:text-ink",
              )}
            >
              2FA Verification
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "setup"}
              onClick={() => setTab("setup")}
              className={cn(
                "rounded-md py-2 text-xs font-semibold transition-colors",
                tab === "setup"
                  ? "bg-primary text-surface"
                  : "text-variant hover:text-ink",
              )}
            >
              2FA Setup &amp; Backup
            </button>
          </div>

          {/* Verify 2FA */}
          {tab === "verify" && (
            <div className="flex flex-col gap-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-tint text-primary">
                  <Shield className="h-5 w-5" />
                </div>
                <div>
                  <h1 className="font-display text-2xl text-ink">
                    Two-Factor Verification
                  </h1>
                  <p className="text-xs text-variant">
                    Enter the 6-digit code from your authenticator app.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-6 gap-2">
                {code.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => {
                      inputRefs.current[idx] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    aria-label={`Authenticator digit ${idx + 1}`}
                    onChange={(e) => handleCodeChange(idx, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(idx, e)}
                    className="rounded-input border border-outline-variant bg-surface py-3 text-center font-mono text-lg font-semibold text-ink focus:border-primary focus:outline-none"
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={async () => {
                  try {
                    await apiFetch("/api/auth/2fa", {
                      method: "POST",
                      body: JSON.stringify({
                        action: "verify",
                        code: code.join(""),
                      }),
                    });
                    emitZoviaSync();
                    toast("2FA verified — signed in as Aarav Mehta");
                    router.push("/account");
                  } catch (err) {
                    toast(
                      err instanceof Error
                        ? err.message
                        : "Invalid 2FA code.",
                    );
                  }
                }}
                className="w-full rounded-input bg-primary py-3 text-center text-sm font-semibold text-surface transition-colors hover:bg-primary-container"
              >
                Verify &amp; sign in
              </button>
            </div>
          )}

          {/* Setup 2FA */}
          {tab === "setup" && (
            <div className="flex flex-col gap-5">
              <h1 className="font-display text-2xl text-ink">
                Enable Authenticator 2FA
              </h1>

              <div className="flex flex-col items-center gap-4 rounded-card border border-outline-variant bg-background/60 p-4 sm:flex-row">
                <div className="flex h-28 w-28 shrink-0 items-center justify-center rounded-input border border-outline-variant bg-surface">
                  <QrCodeSvg />
                </div>
                <div className="flex flex-col gap-1.5 text-center sm:text-left">
                  <span className="text-sm font-semibold text-ink">
                    Scan QR with Google Authenticator or Authy
                  </span>
                  <span className="text-xs text-variant">Manual setup key:</span>
                  <div className="flex items-center justify-center gap-2 sm:justify-start">
                    <code className="rounded-input border border-outline-variant bg-surface px-2.5 py-1 font-mono text-xs text-ink">
                      ZOVIA-9K4M-2PL8-XQ71
                    </code>
                    <button
                      type="button"
                      onClick={copySetupKey}
                      aria-label="Copy setup key"
                      className="rounded-input border border-outline-variant bg-surface p-1.5 text-variant transition-colors hover:border-primary hover:text-primary"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="rounded-card border border-outline-variant bg-primary-tint/50 p-4">
                <span className="mb-2 block text-xs font-semibold text-ink">
                  Single-use Recovery Codes
                </span>
                <div className="grid grid-cols-2 gap-1.5 font-mono text-xs text-variant">
                  {RECOVERY_CODES.map((rc) => (
                    <span key={rc}>{rc}</span>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={async () => {
                  try {
                    await apiFetch("/api/auth/2fa", {
                      method: "POST",
                      body: JSON.stringify({ action: "enable" }),
                    });
                    setActivated(true);
                    toast("Two-factor authentication enabled");
                  } catch (err) {
                    toast(
                      err instanceof Error
                        ? err.message
                        : "Could not enable 2FA.",
                    );
                  }
                }}
                className="w-full rounded-input bg-primary py-3 text-sm font-semibold text-surface transition-colors hover:bg-primary-container"
              >
                Confirm &amp; activate 2FA
              </button>

              {activated && (
                <p className="text-center text-xs font-medium text-success">
                  Two-factor authentication is now enabled on your account.
                </p>
              )}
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
