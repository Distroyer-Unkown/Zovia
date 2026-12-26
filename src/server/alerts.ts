import { randomUUID } from "node:crypto";
import { getSupabaseAdmin } from "./supabase";

export interface PriceDropAlertRecord {
  id: string;
  productId: string;
  productTitle: string;
  email: string;
  targetPriceInr: number;
  createdAt: string;
}

const BUCKET = process.env.SUPABASE_STORAGE_BUCKET || "zovia-uploads";
const STORAGE_PATH = "system/price-alerts.json";

const globalForAlerts = globalThis as unknown as {
  __zoviaPriceAlerts?: PriceDropAlertRecord[];
};

async function loadAlerts(): Promise<PriceDropAlertRecord[]> {
  if (globalForAlerts.__zoviaPriceAlerts) {
    return globalForAlerts.__zoviaPriceAlerts;
  }
  const sb = getSupabaseAdmin();
  if (!sb) {
    globalForAlerts.__zoviaPriceAlerts = [];
    return [];
  }
  try {
    const { data, error } = await sb.storage.from(BUCKET).download(STORAGE_PATH);
    if (error || !data) {
      globalForAlerts.__zoviaPriceAlerts = [];
      return [];
    }
    const parsed = JSON.parse(await data.text());
    const items = Array.isArray(parsed) ? (parsed as PriceDropAlertRecord[]) : [];
    globalForAlerts.__zoviaPriceAlerts = items;
    return items;
  } catch {
    return [];
  }
}

async function saveAlerts(items: PriceDropAlertRecord[]): Promise<void> {
  globalForAlerts.__zoviaPriceAlerts = items;
  const sb = getSupabaseAdmin();
  if (!sb) return;
  await sb.storage
    .from(BUCKET)
    .upload(STORAGE_PATH, Buffer.from(JSON.stringify(items, null, 2), "utf8"), {
      contentType: "application/json",
      upsert: true,
    });
}

export async function subscribePriceDropAlert(params: {
  productId: string;
  productTitle: string;
  email: string;
  currentPriceInr: number;
}): Promise<PriceDropAlertRecord> {
  const existing = await loadAlerts();
  const normalizedEmail = params.email.trim().toLowerCase();
  const duplicate = existing.find(
    (a) =>
      a.productId === params.productId &&
      a.email.toLowerCase() === normalizedEmail,
  );
  if (duplicate) return duplicate;

  const record: PriceDropAlertRecord = {
    id: `alt_${randomUUID()}`,
    productId: params.productId,
    productTitle: params.productTitle,
    email: normalizedEmail,
    targetPriceInr: params.currentPriceInr,
    createdAt: new Date().toISOString(),
  };

  await saveAlerts([record, ...existing]);
  return record;
}
