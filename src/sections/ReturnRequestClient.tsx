"use client";

import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { useCurrency } from "@/lib/currency";
import { cn } from "@/lib/cn";
import { useToast } from "@/components/Toast";
import { Returns } from "@/components/icons";

type ReturnView = "form" | "status";
type RefundMethod = "upi" | "credit";

export function ReturnRequestClient() {
  const { toast } = useToast();
  const { formatPrice } = useCurrency();

  const [view, setView] = useState<ReturnView>("form");
  const [reason, setReason] = useState("Received wrong color or edition");
  const [description, setDescription] = useState(
    "Ordered Deep Navy Standard Wireless, but box arrived with Obsidian Matte colorway.",
  );
  const [refundMethod, setRefundMethod] = useState<RefundMethod>("upi");
  const [uploadedPhotos, setUploadedPhotos] = useState<
    Array<{ name: string; url: string }>
  >([]);
  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const [returnId, setReturnId] = useState("RET-77210");
  const [refundAmountInr, setRefundAmountInr] = useState(12499);
  const [pickupWindow, setPickupWindow] = useState(
    "Scheduled Dec 26, 10 AM–1 PM",
  );

  useEffect(() => {
    apiFetch<{
      returns: Array<{
        id: string;
        refundAmountInr: number;
        pickupWindow: string;
        refundMethod: RefundMethod;
      }>;
    }>("/api/returns")
      .then((res) => {
        const latest = res.returns?.[0];
        if (latest) {
          setReturnId(latest.id);
          setRefundAmountInr(latest.refundAmountInr);
          setPickupWindow(latest.pickupWindow);
          setRefundMethod(latest.refundMethod);
        }
      })
      .catch(() => {});
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!reason || !description.trim()) {
      toast("Please select a return reason and enter a description.");
      return;
    }
    try {
      const res = await apiFetch<{
        returnRequest: {
          id: string;
          refundAmountInr: number;
          pickupWindow: string;
        };
      }>("/api/returns", {
        method: "POST",
        body: JSON.stringify({
          orderId: "ZOV-2026-84912",
          productId: "cat-1",
          reason,
          description,
          refundMethod,
        }),
      });
      setReturnId(res.returnRequest.id);
      setRefundAmountInr(res.returnRequest.refundAmountInr);
      setPickupWindow(res.returnRequest.pickupWindow);
      toast(
        `Return request #${res.returnRequest.id} submitted — pickup scheduled.`,
      );
      setView("status");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Return submission failed.");
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      {/* Focused Header */}
      <header className="sticky top-0 z-40 border-b border-outline-variant bg-surface">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 lg:px-6">
          <Link href="/" className="flex shrink-0 items-center gap-2.5">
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
              Zovia Returns
            </span>
          </Link>
          <Link
            href="/account"
            className="text-sm font-semibold text-primary hover:underline"
          >
            Back to orders
          </Link>
        </div>
      </header>

      <main
        id="main"
        className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 py-8"
      >
        {/* Top Row */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="font-mono text-xs font-medium text-primary">
              ORDER #ZOV-2026-84912
            </span>
            <h1 className="font-display text-3xl leading-tight text-ink lg:text-4xl">
              Request a Product Return
            </h1>
          </div>

          <div
            role="tablist"
            aria-label="Return view"
            className="flex items-center gap-1 rounded-input border border-outline-variant bg-surface p-1 shadow-base"
          >
            <button
              type="button"
              role="tab"
              aria-selected={view === "form"}
              onClick={() => setView("form")}
              className={cn(
                "rounded-md px-3 py-1.5 text-xs font-semibold transition-colors",
                view === "form"
                  ? "bg-primary text-surface"
                  : "text-variant hover:text-ink",
              )}
            >
              Return Form
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={view === "status"}
              onClick={() => setView("status")}
              className={cn(
                "rounded-md px-3 py-1.5 text-xs font-semibold transition-colors",
                view === "status"
                  ? "bg-primary text-surface"
                  : "text-variant hover:text-ink",
              )}
            >
              Return Status
            </button>
          </div>
        </div>

        {/* Return Request Form */}
        {view === "form" && (
          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-6 rounded-card border border-outline-variant bg-surface p-6 shadow-base sm:p-8"
          >
            <div className="flex items-center gap-4 border-b border-outline-variant pb-4">
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-input bg-seafoam/40">
                <Image
                  src="/images/product-headphones.svg"
                  alt="SoundCraft ANC Studio Headphones"
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              </div>
              <div>
                <p className="text-sm font-semibold text-ink">
                  SoundCraft ANC Studio Headphones
                </p>
                <p className="text-xs text-variant">
                  Sold by SoundCraft Global · Eligible for 14-day return until
                  Jan 11
                </p>
              </div>
            </div>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-ink">
                Reason for return <span className="text-error">*</span>
              </span>
              <select
                required
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="rounded-input border border-outline-variant bg-surface px-3 py-2.5 text-sm text-ink focus:border-primary focus:outline-none"
              >
                <option value="">Select a mandatory reason...</option>
                <option value="Received wrong color or edition">
                  Received wrong color or edition
                </option>
                <option value="Product arrived damaged or defective">
                  Product arrived damaged or defective
                </option>
                <option value="Fit or comfort did not match expectations">
                  Fit or comfort did not match expectations
                </option>
                <option value="Missing accessories in box">
                  Missing accessories in box
                </option>
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-ink">
                Detailed description <span className="text-error">*</span>
              </span>
              <textarea
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="rounded-input border border-outline-variant bg-surface px-3 py-2.5 text-sm text-ink focus:border-primary focus:outline-none"
              />
            </label>

            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-ink">
                Upload photos (optional)
              </span>
              <label className="flex cursor-pointer flex-col items-center rounded-card border-2 border-dashed border-outline-variant bg-background/60 p-6 text-center transition-colors hover:border-primary">
                <Returns className="h-7 w-7 text-primary" />
                <p className="mt-2 text-sm text-ink">
                  {uploadingPhotos ? (
                    "Uploading photos to Supabase Storage…"
                  ) : (
                    <>
                      Drag &amp; drop product or packaging photos, or{" "}
                      <span className="font-semibold text-primary underline">
                        browse files
                      </span>
                    </>
                  )}
                </p>
                <p className="mt-0.5 text-xs text-variant">
                  PNG, JPG, WebP up to 10 MB
                </p>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml"
                  multiple
                  className="sr-only"
                  onChange={async (e) => {
                    const selected = Array.from(e.target.files ?? []);
                    if (selected.length === 0) return;
                    setUploadingPhotos(true);
                    try {
                      const results: Array<{ name: string; url: string }> = [];
                      for (const file of selected) {
                        const fd = new FormData();
                        fd.append("file", file);
                        fd.append("folder", "returns");
                        const r = await fetch("/api/uploads", {
                          method: "POST",
                          body: fd,
                        });
                        const json = (await r.json()) as {
                          ok: boolean;
                          data?: { url: string; name: string };
                          error?: { message: string };
                        };
                        if (!r.ok || !json.ok || !json.data) {
                          throw new Error(
                            json.error?.message ?? "Upload failed",
                          );
                        }
                        results.push({
                          name: json.data.name,
                          url: json.data.url,
                        });
                      }
                      setUploadedPhotos((prev) => [...prev, ...results]);
                      toast(`Uploaded ${results.length} photo(s)`);
                    } catch (err) {
                      toast(
                        err instanceof Error ? err.message : "Upload failed",
                      );
                    } finally {
                      setUploadingPhotos(false);
                    }
                  }}
                />
              </label>
              {uploadedPhotos.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {uploadedPhotos.map((photo, idx) => (
                    <div
                      key={`${photo.url}-${idx}`}
                      className="flex items-center gap-2 rounded-input border border-outline-variant bg-surface px-2.5 py-1.5 text-xs text-ink"
                    >
                      <Image
                        src={photo.url}
                        alt={photo.name}
                        width={24}
                        height={24}
                        className="h-6 w-6 rounded object-cover"
                      />
                      <span className="max-w-[140px] truncate">
                        {photo.name}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-col gap-2.5">
              <span className="text-xs font-semibold text-ink">
                Preferred Refund Method
              </span>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {(
                  [
                    {
                      id: "upi",
                      title: "Original Razorpay UPI",
                      detail: "Refunded in 2–4 business days",
                    },
                    {
                      id: "credit",
                      title: "Zovia Instant Credit",
                      detail: "Instant credit upon pickup scan",
                    },
                  ] as const
                ).map((opt) => {
                  const active = refundMethod === opt.id;
                  return (
                    <label
                      key={opt.id}
                      className={cn(
                        "flex cursor-pointer items-start gap-2.5 rounded-input p-4 transition-colors",
                        active
                          ? "border-2 border-primary bg-primary-tint/40"
                          : "border border-outline-variant hover:border-primary",
                      )}
                    >
                      <input
                        type="radio"
                        name="refund"
                        checked={active}
                        onChange={() => setRefundMethod(opt.id)}
                        className="mt-1 h-4 w-4 text-primary accent-primary"
                      />
                      <div>
                        <span className="block text-sm font-semibold text-ink">
                          {opt.title}
                        </span>
                        <span className="text-xs text-variant">
                          {opt.detail}
                        </span>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              className="w-full rounded-input bg-primary py-3.5 text-sm font-semibold text-surface shadow-base transition-colors hover:bg-primary-container"
            >
              Submit return request
            </button>
          </form>
        )}

        {/* Return Status Tracker */}
        {view === "status" && (
          <section className="flex flex-col gap-6 rounded-card border border-outline-variant bg-surface p-6 shadow-base sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="inline-block rounded-pill bg-warning-container px-2.5 py-1 text-xs font-semibold text-warning">
                  Pickup Scheduled
                </span>
                <h2 className="mt-1.5 font-display text-2xl text-ink">
                  Return #{returnId}
                </h2>
              </div>
              <span className="text-lg font-semibold tabular-nums text-ink">
                Refund: {formatPrice(refundAmountInr)}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-card border border-success bg-success-container/40 p-4">
                <span className="block text-sm font-semibold text-ink">
                  1. Request Approved
                </span>
                <span className="text-xs text-variant">
                  Auto-approved · Dec 24
                </span>
              </div>
              <div className="rounded-card border-2 border-primary bg-primary-tint p-4">
                <span className="block text-sm font-semibold text-primary">
                  2. Doorstep Pickup
                </span>
                <span className="text-xs text-variant">{pickupWindow}</span>
              </div>
              <div className="rounded-card border border-outline-variant bg-background/60 p-4 opacity-75">
                <span className="block text-sm font-semibold text-variant">
                  3. Refund Processed
                </span>
                <span className="text-xs text-variant">
                  {refundMethod === "upi"
                    ? "To Razorpay UPI"
                    : "To Zovia Instant Credit"}
                </span>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* Focused Footer */}
      <footer className="mt-auto bg-ink py-5 text-center text-xs text-white/75">
        <span>
          Zovia · Discover more. Shop smarter. ·{" "}
          <Link href="/" className="underline hover:text-white">
            Returns Policy
          </Link>
        </span>
      </footer>
    </div>
  );
}
