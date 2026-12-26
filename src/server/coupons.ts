import { randomUUID } from "node:crypto";
import { getSupabaseAdmin } from "./supabase";

export interface SellerCouponRecord {
  id: string;
  code: string;
  discountPercent: number;
  productIds: string[];
  sellerName: string;
  description: string;
  active: boolean;
  usesCount?: number;
  discountGivenInr?: number;
  revenueInr?: number;
  createdAt: string;
}

const BUCKET = process.env.SUPABASE_STORAGE_BUCKET || "zovia-uploads";
const STORAGE_PATH = "system/seller-coupons.json";

const globalForCoupons = globalThis as unknown as {
  __zoviaSellerCoupons?: { items: SellerCouponRecord[]; loadedAt: number };
};

const CACHE_TTL_MS = 30_000;

export async function listSellerCoupons(
  forceRefresh = false,
): Promise<SellerCouponRecord[]> {
  const cached = globalForCoupons.__zoviaSellerCoupons;
  if (
    !forceRefresh &&
    cached &&
    Date.now() - cached.loadedAt < CACHE_TTL_MS
  ) {
    return cached.items;
  }

  const sb = getSupabaseAdmin();
  if (!sb) {
    if (!cached) {
      const empty: SellerCouponRecord[] = [];
      globalForCoupons.__zoviaSellerCoupons = {
        items: empty,
        loadedAt: Date.now(),
      };
      return empty;
    }
    return cached.items;
  }

  try {
    const { data, error } = await sb.storage.from(BUCKET).download(STORAGE_PATH);
    if (error || !data) {
      globalForCoupons.__zoviaSellerCoupons = {
        items: [],
        loadedAt: Date.now(),
      };
      return [];
    }
    const text = await data.text();
    const parsed = JSON.parse(text);
    const items = Array.isArray(parsed) ? (parsed as SellerCouponRecord[]) : [];
    globalForCoupons.__zoviaSellerCoupons = { items, loadedAt: Date.now() };
    return items;
  } catch {
    return cached?.items ?? [];
  }
}

async function persistSellerCoupons(items: SellerCouponRecord[]): Promise<void> {
  globalForCoupons.__zoviaSellerCoupons = { items, loadedAt: Date.now() };
  const sb = getSupabaseAdmin();
  if (!sb) return;

  const payload = Buffer.from(JSON.stringify(items, null, 2), "utf8");
  await sb.storage.from(BUCKET).upload(STORAGE_PATH, payload, {
    contentType: "application/json",
    upsert: true,
  });
}

export async function createSellerCoupon(params: {
  code: string;
  discountPercent: number;
  productIds: string[];
  sellerName: string;
}): Promise<SellerCouponRecord> {
  const existing = await listSellerCoupons(true);
  const normalizedCode = params.code.trim().toUpperCase();
  if (existing.some((c) => c.code === normalizedCode && c.active)) {
    throw new Error(`Coupon code "${normalizedCode}" already exists.`);
  }

  const record: SellerCouponRecord = {
    id: `cpn_${randomUUID()}`,
    code: normalizedCode,
    discountPercent: params.discountPercent,
    productIds: params.productIds,
    sellerName: params.sellerName,
    description: `${params.discountPercent}% off ${params.productIds.length} ${params.sellerName} product${params.productIds.length === 1 ? "" : "s"}`,
    active: true,
    usesCount: 0,
    discountGivenInr: 0,
    revenueInr: 0,
    createdAt: new Date().toISOString(),
  };

  await persistSellerCoupons([record, ...existing]);
  return record;
}

export async function deleteSellerCoupon(id: string): Promise<void> {
  const existing = await listSellerCoupons(true);
  const next = existing.filter((c) => c.id !== id);
  await persistSellerCoupons(next);
}

export async function findSellerCouponByCode(
  code: string,
): Promise<SellerCouponRecord | null> {
  const normalized = code.trim().toUpperCase();
  const cached = await listSellerCoupons(false);
  const hit = cached.find((c) => c.active && c.code === normalized);
  if (hit) return hit;

  // Force refresh so newly created coupons work immediately across serverless instances
  const fresh = await listSellerCoupons(true);
  return fresh.find((c) => c.active && c.code === normalized) ?? null;
}

export async function recordSellerCouponRedemption(params: {
  code: string;
  discountInr: number;
  revenueInr: number;
}): Promise<void> {
  const normalized = params.code.trim().toUpperCase();
  const all = await listSellerCoupons(true);
  let updated = false;
  const next = all.map((c) => {
    if (c.active && c.code === normalized) {
      updated = true;
      return {
        ...c,
        usesCount: (c.usesCount ?? 0) + 1,
        discountGivenInr: (c.discountGivenInr ?? 0) + params.discountInr,
        revenueInr: (c.revenueInr ?? 0) + params.revenueInr,
      };
    }
    return c;
  });
  if (updated) {
    await persistSellerCoupons(next);
  }
}
