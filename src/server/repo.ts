import type { CatalogCategory, Product, SellerRegion } from "@/types";
import { getStore } from "./store";
import { getSupabaseAdmin } from "./supabase";
import type {
  AddressRecord,
  CartState,
  OrderRecord,
  OtpChallenge,
  ReturnRecord,
  SellerPlanId,
  SellerProfile,
  SupportTicket,
  UserRecord,
} from "./types";

/* ---------- Row mappers for Supabase ---------- */

function mapProductRow(row: Record<string, unknown>): Product {
  return {
    id: String(row.id),
    title: String(row.title),
    maker: String(row.maker),
    location: String(row.location),
    priceInr: Number(row.price_inr),
    originalPriceInr:
      row.original_price_inr != null ? Number(row.original_price_inr) : undefined,
    discountLabel:
      row.discount_label != null ? String(row.discount_label) : undefined,
    description: row.description != null ? String(row.description) : undefined,
    rating: Number(row.rating),
    reviews: Number(row.reviews),
    tag: (row.tag as Product["tag"]) ?? undefined,
    image: String(row.image),
    imageAlt: String(row.image_alt),
    gallery: (row.gallery as Product["gallery"]) ?? undefined,
    colors: (row.colors as Product["colors"]) ?? undefined,
    editions: (row.editions as Product["editions"]) ?? undefined,
    sellerPositive:
      row.seller_positive != null ? String(row.seller_positive) : undefined,
    customerReviews:
      (row.customer_reviews as Product["customerReviews"]) ?? undefined,
    category: (row.category as CatalogCategory) ?? undefined,
    region: (row.region as SellerRegion) ?? undefined,
  };
}

function mapAddressRow(row: Record<string, unknown>): AddressRecord {
  return {
    id: String(row.id),
    label: String(row.label),
    street: String(row.street),
    city: String(row.city),
    postalCode: String(row.postal_code),
    country: String(row.country),
    phone: String(row.phone),
    isDefault: Boolean(row.is_default),
  };
}

function mapUserRow(
  row: Record<string, unknown>,
  addresses: AddressRecord[],
): UserRecord {
  return {
    id: String(row.id),
    name: String(row.name),
    email: String(row.email),
    phone: String(row.phone),
    passwordHash: String(row.password_hash),
    twoFactorEnabled: Boolean(row.two_factor_enabled),
    twoFactorSecret: String(row.two_factor_secret),
    recoveryCodes: Array.isArray(row.recovery_codes)
      ? (row.recovery_codes as string[])
      : [],
    addresses,
    createdAt: String(row.created_at),
  };
}

/* ---------- Users & Auth ---------- */

export async function repoFindUserById(id: string): Promise<UserRecord | null> {
  const sb = getSupabaseAdmin();
  if (!sb) {
    return getStore().users.find((u) => u.id === id) ?? null;
  }
  const { data: userRow } = await sb
    .from("zovia_users")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (!userRow) return null;

  const { data: addrRows } = await sb
    .from("zovia_addresses")
    .select("*")
    .eq("user_id", id);
  return mapUserRow(userRow, (addrRows ?? []).map(mapAddressRow));
}

export async function repoFindUserByIdentifier(
  identifier: string,
): Promise<UserRecord | null> {
  const trimmed = identifier.trim();
  const normalized = trimmed.toLowerCase();
  const normalizedPhone = trimmed.replace(/\s+/g, "");
  const sb = getSupabaseAdmin();
  if (!sb) {
    return (
      getStore().users.find(
        (u) =>
          u.email.toLowerCase() === normalized ||
          u.phone.replace(/\s+/g, "") === normalizedPhone,
      ) ?? null
    );
  }

  let userRow: Record<string, unknown> | null = null;
  if (normalized.includes("@")) {
    const { data } = await sb
      .from("zovia_users")
      .select("*")
      .ilike("email", normalized)
      .maybeSingle();
    userRow = data;
  } else {
    const { data: exactPhone } = await sb
      .from("zovia_users")
      .select("*")
      .eq("phone", trimmed)
      .maybeSingle();
    if (exactPhone) {
      userRow = exactPhone;
    } else {
      const { data: allUsers } = await sb.from("zovia_users").select("*");
      userRow =
        (allUsers ?? []).find(
          (u) => String(u.phone).replace(/\s+/g, "") === normalizedPhone,
        ) ?? null;
    }
  }

  if (!userRow) return null;

  const { data: addrRows } = await sb
    .from("zovia_addresses")
    .select("*")
    .eq("user_id", String(userRow.id));
  return mapUserRow(userRow, (addrRows ?? []).map(mapAddressRow));
}

export async function repoCreateUser(user: UserRecord): Promise<UserRecord> {
  const sb = getSupabaseAdmin();
  if (!sb) {
    const store = getStore();
    store.users.push(user);
    store.cartsByUserId[user.id] = { items: [], couponCode: null };
    store.wishlistsByUserId[user.id] = [];
    return user;
  }
  const { error: userErr } = await sb.from("zovia_users").insert({
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    password_hash: user.passwordHash,
    two_factor_enabled: user.twoFactorEnabled,
    two_factor_secret: user.twoFactorSecret,
    recovery_codes: user.recoveryCodes,
    created_at: user.createdAt,
  });
  if (userErr) {
    throw new Error(`Could not create user: ${userErr.message}`);
  }
  const { error: cartErr } = await sb
    .from("zovia_carts")
    .insert({ user_id: user.id, coupon_code: null });
  if (cartErr) {
    throw new Error(`Could not initialize user cart: ${cartErr.message}`);
  }
  return user;
}

export async function repoUpdateUserPassword(
  userId: string,
  passwordHash: string,
): Promise<void> {
  const sb = getSupabaseAdmin();
  if (!sb) {
    const user = getStore().users.find((u) => u.id === userId);
    if (user) user.passwordHash = passwordHash;
    return;
  }
  const { error } = await sb
    .from("zovia_users")
    .update({ password_hash: passwordHash })
    .eq("id", userId);
  if (error) {
    throw new Error(`Could not update password: ${error.message}`);
  }
}

export async function repoEnableUser2FA(userId: string): Promise<void> {
  const sb = getSupabaseAdmin();
  if (!sb) {
    const user = getStore().users.find((u) => u.id === userId);
    if (user) user.twoFactorEnabled = true;
    return;
  }
  const { error } = await sb
    .from("zovia_users")
    .update({ two_factor_enabled: true })
    .eq("id", userId);
  if (error) {
    throw new Error(`Could not enable 2FA: ${error.message}`);
  }
}

export async function repoSaveOtpChallenge(c: OtpChallenge): Promise<void> {
  const sb = getSupabaseAdmin();
  if (!sb) {
    getStore().otpChallenges.push(c);
    return;
  }
  const { error } = await sb.from("zovia_otp_challenges").insert({
    id: c.id,
    identifier: c.identifier,
    code: c.code,
    purpose: c.purpose,
    expires_at: c.expiresAt,
    verified: c.verified,
  });
  if (error) {
    throw new Error(`Could not save OTP challenge: ${error.message}`);
  }
}

export async function repoFindOtpChallenge(
  challengeId?: string,
  identifier?: string,
): Promise<OtpChallenge | null> {
  const sb = getSupabaseAdmin();
  if (!sb) {
    const list = getStore().otpChallenges;
    return (
      (challengeId
        ? list.find((c) => c.id === challengeId)
        : list.find(
            (c) =>
              !c.verified &&
              (!identifier ||
                c.identifier.toLowerCase() === identifier.toLowerCase()),
          )) ?? null
    );
  }
  let q = sb.from("zovia_otp_challenges").select("*");
  if (challengeId) {
    q = q.eq("id", challengeId);
  } else {
    q = q.eq("verified", false);
    if (identifier) q = q.ilike("identifier", identifier);
  }
  const { data } = await q.order("created_at", { ascending: false }).limit(1).maybeSingle();
  if (!data) return null;
  return {
    id: String(data.id),
    identifier: String(data.identifier),
    code: String(data.code),
    purpose: data.purpose as OtpChallenge["purpose"],
    expiresAt: Number(data.expires_at),
    verified: Boolean(data.verified),
  };
}

export async function repoMarkOtpVerified(id: string): Promise<void> {
  const sb = getSupabaseAdmin();
  if (!sb) {
    const c = getStore().otpChallenges.find((x) => x.id === id);
    if (c) c.verified = true;
    return;
  }
  await sb
    .from("zovia_otp_challenges")
    .update({ verified: true })
    .eq("id", id);
}

/* ---------- Products (with 30s in-memory cache for low latency) ---------- */

const globalForCatalogCache = globalThis as unknown as {
  __zoviaCatalogCache?: { products: Product[]; loadedAt: number };
};
const CATALOG_CACHE_TTL_MS = 30_000;

function invalidateCatalogCache() {
  globalForCatalogCache.__zoviaCatalogCache = undefined;
}

export async function repoListProducts(): Promise<Product[]> {
  const sb = getSupabaseAdmin();
  if (!sb) return getStore().products;
  const cached = globalForCatalogCache.__zoviaCatalogCache;
  if (cached && Date.now() - cached.loadedAt < CATALOG_CACHE_TTL_MS) {
    return cached.products;
  }
  const { data } = await sb
    .from("zovia_products")
    .select("*")
    .order("created_at", { ascending: false });
  const mapped = (data ?? []).map(mapProductRow);
  globalForCatalogCache.__zoviaCatalogCache = {
    products: mapped,
    loadedAt: Date.now(),
  };
  return mapped;
}

export async function repoGetProduct(id: string): Promise<Product | null> {
  const sb = getSupabaseAdmin();
  if (!sb) return getStore().products.find((p) => p.id === id) ?? null;
  const cached = globalForCatalogCache.__zoviaCatalogCache;
  const cachedHit =
    cached && Date.now() - cached.loadedAt < CATALOG_CACHE_TTL_MS
      ? cached.products.find((p) => p.id === id)
      : undefined;
  if (cachedHit) return cachedHit;
  const { data } = await sb
    .from("zovia_products")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  return data ? mapProductRow(data) : null;
}

export async function repoGetProductsByIds(ids: string[]): Promise<Product[]> {
  if (ids.length === 0) return [];
  const sb = getSupabaseAdmin();
  if (!sb) return getStore().products.filter((p) => ids.includes(p.id));
  const cached = globalForCatalogCache.__zoviaCatalogCache;
  if (cached && Date.now() - cached.loadedAt < CATALOG_CACHE_TTL_MS) {
    return cached.products.filter((p) => ids.includes(p.id));
  }
  const { data } = await sb
    .from("zovia_products")
    .select(
      "id,title,maker,location,price_inr,rating,reviews,tag,image,image_alt,category,region",
    )
    .in("id", ids);
  return (data ?? []).map(mapProductRow);
}

export async function repoCreateProduct(product: Product): Promise<Product> {
  const sb = getSupabaseAdmin();
  if (!sb) {
    getStore().products.unshift(product);
    return product;
  }
  await sb.from("zovia_products").insert({
    id: product.id,
    title: product.title,
    maker: product.maker,
    location: product.location,
    price_inr: product.priceInr,
    description: product.description ?? null,
    rating: product.rating,
    reviews: product.reviews,
    tag: product.tag ?? null,
    image: product.image,
    image_alt: product.imageAlt,
    category: product.category ?? null,
    region: product.region ?? null,
  });
  invalidateCatalogCache();
  return product;
}

export async function repoUpdateProduct(
  id: string,
  patch: { priceInr?: number; title?: string },
): Promise<Product | null> {
  const sb = getSupabaseAdmin();
  if (!sb) {
    const p = getStore().products.find((x) => x.id === id);
    if (!p) return null;
    if (patch.priceInr !== undefined) p.priceInr = patch.priceInr;
    if (patch.title !== undefined) p.title = patch.title;
    return p;
  }
  const updateObj: Record<string, unknown> = {};
  if (patch.priceInr !== undefined) updateObj.price_inr = patch.priceInr;
  if (patch.title !== undefined) updateObj.title = patch.title;
  const { data } = await sb
    .from("zovia_products")
    .update(updateObj)
    .eq("id", id)
    .select("*")
    .maybeSingle();
  invalidateCatalogCache();
  return data ? mapProductRow(data) : null;
}

export async function repoDeleteProduct(id: string): Promise<boolean> {
  const sb = getSupabaseAdmin();
  if (!sb) {
    const store = getStore();
    const before = store.products.length;
    store.products = store.products.filter((p) => p.id !== id);
    return store.products.length < before;
  }
  const { error } = await sb.from("zovia_products").delete().eq("id", id);
  invalidateCatalogCache();
  return !error;
}

/* ---------- Cart & Wishlist ---------- */

export async function repoGetCart(userId: string): Promise<CartState> {
  const sb = getSupabaseAdmin();
  if (!sb) {
    const store = getStore();
    const cart = store.cartsByUserId[userId] ?? { items: [], couponCode: null };
    store.cartsByUserId[userId] = cart;
    return cart;
  }
  const [{ data: cartRow }, { data: itemRows }] = await Promise.all([
    sb.from("zovia_carts").select("*").eq("user_id", userId).maybeSingle(),
    sb.from("zovia_cart_items").select("*").eq("user_id", userId),
  ]);
  return {
    couponCode: cartRow?.coupon_code ? String(cartRow.coupon_code) : null,
    items: (itemRows ?? []).map((r) => ({
      id: String(r.id),
      productId: String(r.product_id),
      variant: String(r.variant),
      qty: Number(r.qty),
    })),
  };
}

export async function repoSaveCart(
  userId: string,
  cart: CartState,
): Promise<void> {
  const sb = getSupabaseAdmin();
  if (!sb) {
    getStore().cartsByUserId[userId] = cart;
    return;
  }
  await sb
    .from("zovia_carts")
    .upsert({ user_id: userId, coupon_code: cart.couponCode });
  await sb.from("zovia_cart_items").delete().eq("user_id", userId);
  if (cart.items.length > 0) {
    await sb.from("zovia_cart_items").insert(
      cart.items.map((i) => ({
        id: i.id,
        user_id: userId,
        product_id: i.productId,
        variant: i.variant,
        qty: i.qty,
      })),
    );
  }
}

export async function repoUpsertCartItem(
  userId: string,
  item: { id: string; productId: string; variant: string; qty: number },
  isExisting: boolean,
): Promise<void> {
  const sb = getSupabaseAdmin();
  if (!sb) {
    const cart = await repoGetCart(userId);
    const existing = cart.items.find((i) => i.id === item.id);
    if (existing) {
      existing.qty = item.qty;
    } else {
      cart.items.push(item);
    }
    return;
  }
  if (isExisting) {
    await sb
      .from("zovia_cart_items")
      .update({ qty: item.qty })
      .eq("id", item.id)
      .eq("user_id", userId);
  } else {
    await sb.from("zovia_cart_items").insert({
      id: item.id,
      user_id: userId,
      product_id: item.productId,
      variant: item.variant,
      qty: item.qty,
    });
  }
}

export async function repoRemoveCartItem(
  userId: string,
  itemId?: string,
): Promise<void> {
  const sb = getSupabaseAdmin();
  if (!sb) {
    const cart = await repoGetCart(userId);
    cart.items = itemId ? cart.items.filter((i) => i.id !== itemId) : [];
    return;
  }
  let q = sb.from("zovia_cart_items").delete().eq("user_id", userId);
  if (itemId) q = q.eq("id", itemId);
  await q;
}

export async function repoGetWishlistIds(userId: string): Promise<string[]> {
  const sb = getSupabaseAdmin();
  if (!sb) return getStore().wishlistsByUserId[userId] ?? [];
  const { data } = await sb
    .from("zovia_wishlists")
    .select("product_id")
    .eq("user_id", userId);
  return (data ?? []).map((r) => String(r.product_id));
}

export async function repoToggleWishlist(
  userId: string,
  productId: string,
): Promise<{ saved: boolean; ids: string[] }> {
  const sb = getSupabaseAdmin();
  if (!sb) {
    const store = getStore();
    const cur = store.wishlistsByUserId[userId] ?? [];
    const exists = cur.includes(productId);
    const next = exists
      ? cur.filter((id) => id !== productId)
      : [...cur, productId];
    store.wishlistsByUserId[userId] = next;
    return { saved: !exists, ids: next };
  }
  const { data: existing } = await sb
    .from("zovia_wishlists")
    .select("product_id")
    .eq("user_id", userId)
    .eq("product_id", productId)
    .maybeSingle();

  if (existing) {
    await sb
      .from("zovia_wishlists")
      .delete()
      .eq("user_id", userId)
      .eq("product_id", productId);
  } else {
    await sb
      .from("zovia_wishlists")
      .insert({ user_id: userId, product_id: productId });
  }
  const ids = await repoGetWishlistIds(userId);
  return { saved: !existing, ids };
}

/* ---------- Orders & Returns ---------- */

export async function repoCreateOrder(order: OrderRecord): Promise<OrderRecord> {
  const sb = getSupabaseAdmin();
  if (!sb) {
    getStore().orders.unshift(order);
    return order;
  }
  await sb.from("zovia_orders").insert({
    id: order.id,
    user_id: order.userId,
    address: order.address,
    shipping_method: order.shippingMethod,
    currency: order.currency,
    coupon_code: order.couponCode,
    subtotal_inr: order.subtotalInr,
    discount_inr: order.discountInr,
    gst_inr: order.gstInr,
    shipping_inr: order.shippingInr,
    total_inr: order.totalInr,
    status: order.status,
    razorpay_order_id: order.razorpayOrderId,
    created_at: order.createdAt,
    updated_at: order.updatedAt,
  });
  if (order.items.length > 0) {
    await sb.from("zovia_order_items").insert(
      order.items.map((i) => ({
        order_id: order.id,
        product_id: i.productId,
        title: i.title,
        maker: i.maker,
        variant: i.variant,
        unit_price_inr: i.unitPriceInr,
        qty: i.qty,
        image: i.image,
      })),
    );
  }
  return order;
}

export async function repoListOrders(userId: string): Promise<OrderRecord[]> {
  const sb = getSupabaseAdmin();
  if (!sb) return getStore().orders.filter((o) => o.userId === userId);
  const { data: orderRows } = await sb
    .from("zovia_orders")
    .select("*, zovia_order_items(*)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  return (orderRows ?? []).map((r) => ({
    id: String(r.id),
    userId: String(r.user_id),
    address: r.address as AddressRecord,
    shippingMethod: r.shipping_method as OrderRecord["shippingMethod"],
    currency: r.currency as OrderRecord["currency"],
    couponCode: r.coupon_code ? String(r.coupon_code) : null,
    subtotalInr: Number(r.subtotal_inr),
    discountInr: Number(r.discount_inr),
    gstInr: Number(r.gst_inr),
    shippingInr: Number(r.shipping_inr),
    totalInr: Number(r.total_inr),
    status: r.status as OrderRecord["status"],
    paymentMethod: (r.payment_method as OrderRecord["paymentMethod"]) ?? undefined,
    razorpayOrderId: String(r.razorpay_order_id),
    razorpayPaymentId: r.razorpay_payment_id
      ? String(r.razorpay_payment_id)
      : undefined,
    awb: r.awb ? String(r.awb) : undefined,
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
    items: Array.isArray(r.zovia_order_items)
      ? r.zovia_order_items.map((it: Record<string, unknown>) => ({
          productId: String(it.product_id),
          title: String(it.title),
          maker: String(it.maker),
          variant: String(it.variant),
          unitPriceInr: Number(it.unit_price_inr),
          qty: Number(it.qty),
          image: String(it.image),
        }))
      : [],
  }));
}

export async function repoGetOrder(id: string): Promise<OrderRecord | null> {
  const sb = getSupabaseAdmin();
  if (!sb) return getStore().orders.find((o) => o.id === id) ?? null;
  const { data } = await sb
    .from("zovia_orders")
    .select("*, zovia_order_items(*)")
    .eq("id", id)
    .maybeSingle();
  if (!data) return null;
  return {
    id: String(data.id),
    userId: String(data.user_id),
    address: data.address as AddressRecord,
    shippingMethod: data.shipping_method as OrderRecord["shippingMethod"],
    currency: data.currency as OrderRecord["currency"],
    couponCode: data.coupon_code ? String(data.coupon_code) : null,
    subtotalInr: Number(data.subtotal_inr),
    discountInr: Number(data.discount_inr),
    gstInr: Number(data.gst_inr),
    shippingInr: Number(data.shipping_inr),
    totalInr: Number(data.total_inr),
    status: data.status as OrderRecord["status"],
    paymentMethod:
      (data.payment_method as OrderRecord["paymentMethod"]) ?? undefined,
    razorpayOrderId: String(data.razorpay_order_id),
    razorpayPaymentId: data.razorpay_payment_id
      ? String(data.razorpay_payment_id)
      : undefined,
    awb: data.awb ? String(data.awb) : undefined,
    createdAt: String(data.created_at),
    updatedAt: String(data.updated_at),
    items: Array.isArray(data.zovia_order_items)
      ? data.zovia_order_items.map((it: Record<string, unknown>) => ({
          productId: String(it.product_id),
          title: String(it.title),
          maker: String(it.maker),
          variant: String(it.variant),
          unitPriceInr: Number(it.unit_price_inr),
          qty: Number(it.qty),
          image: String(it.image),
        }))
      : [],
  };
}

export async function repoUpdateOrderPayment(order: OrderRecord): Promise<void> {
  const sb = getSupabaseAdmin();
  if (!sb) return;
  await sb
    .from("zovia_orders")
    .update({
      status: order.status,
      payment_method: order.paymentMethod ?? null,
      razorpay_payment_id: order.razorpayPaymentId ?? null,
      awb: order.awb ?? null,
      updated_at: order.updatedAt,
    })
    .eq("id", order.id);
}

export async function repoListReturns(userId: string): Promise<ReturnRecord[]> {
  const sb = getSupabaseAdmin();
  if (!sb) return getStore().returns.filter((r) => r.userId === userId);
  const { data } = await sb
    .from("zovia_returns")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  return (data ?? []).map((r) => ({
    id: String(r.id),
    orderId: String(r.order_id),
    userId: String(r.user_id),
    productId: String(r.product_id),
    productTitle: String(r.product_title),
    reason: String(r.reason),
    description: String(r.description),
    refundMethod: r.refund_method as ReturnRecord["refundMethod"],
    refundAmountInr: Number(r.refund_amount_inr),
    status: r.status as ReturnRecord["status"],
    pickupWindow: String(r.pickup_window),
    createdAt: String(r.created_at),
  }));
}

export async function repoCreateReturn(
  ret: ReturnRecord,
): Promise<ReturnRecord> {
  const sb = getSupabaseAdmin();
  if (!sb) {
    getStore().returns.unshift(ret);
    return ret;
  }
  await sb.from("zovia_returns").insert({
    id: ret.id,
    order_id: ret.orderId,
    user_id: ret.userId,
    product_id: ret.productId,
    product_title: ret.productTitle,
    reason: ret.reason,
    description: ret.description,
    refund_method: ret.refundMethod,
    refund_amount_inr: ret.refundAmountInr,
    status: ret.status,
    pickup_window: ret.pickupWindow,
    created_at: ret.createdAt,
  });
  return ret;
}

/* ---------- Seller & Support ---------- */

export async function repoGetSeller(): Promise<SellerProfile> {
  const sb = getSupabaseAdmin();
  if (!sb) return getStore().seller;
  const { data } = await sb
    .from("zovia_sellers")
    .select("*")
    .limit(1)
    .maybeSingle();
  if (!data) return getStore().seller;
  return {
    id: String(data.id),
    name: String(data.name),
    hub: String(data.hub),
    planId: data.plan_id as SellerPlanId,
    commissionRate: Number(data.commission_rate),
    monthlyFeeInr: Number(data.monthly_fee_inr),
    nextBillingDate: String(data.next_billing_date),
    revenue30dInr: Number(data.revenue_30d_inr),
    ordersFulfilled: Number(data.orders_fulfilled),
    repeatCustomers: Number(data.repeat_customers),
    rating: Number(data.rating),
  };
}

export async function repoUpdateSellerPlan(
  planId: SellerPlanId,
  commissionRate: number,
  monthlyFeeInr: number,
): Promise<SellerProfile> {
  const sb = getSupabaseAdmin();
  if (!sb) {
    const seller = getStore().seller;
    seller.planId = planId;
    seller.commissionRate = commissionRate;
    seller.monthlyFeeInr = monthlyFeeInr;
    return seller;
  }
  const seller = await repoGetSeller();
  await sb
    .from("zovia_sellers")
    .update({
      plan_id: planId,
      commission_rate: commissionRate,
      monthly_fee_inr: monthlyFeeInr,
    })
    .eq("id", seller.id);
  return { ...seller, planId, commissionRate, monthlyFeeInr };
}

export async function repoCreateSupportTicket(
  ticket: SupportTicket,
): Promise<SupportTicket> {
  const sb = getSupabaseAdmin();
  if (!sb) {
    getStore().supportTickets.unshift(ticket);
    return ticket;
  }
  await sb.from("zovia_support_tickets").insert({
    id: ticket.id,
    name: ticket.name,
    email: ticket.email,
    message: ticket.message,
    status: ticket.status,
    created_at: ticket.createdAt,
  });
  return ticket;
}

/* ---------- Addresses ---------- */

export async function repoListAddresses(
  userId: string,
): Promise<AddressRecord[]> {
  const sb = getSupabaseAdmin();
  if (!sb) {
    return getStore().users.find((u) => u.id === userId)?.addresses ?? [];
  }
  const { data } = await sb
    .from("zovia_addresses")
    .select("*")
    .eq("user_id", userId);
  return (data ?? []).map(mapAddressRow);
}

export async function repoAddAddress(
  userId: string,
  addr: AddressRecord,
): Promise<AddressRecord[]> {
  const sb = getSupabaseAdmin();
  if (!sb) {
    const user = getStore().users.find((u) => u.id === userId);
    if (user) {
      if (addr.isDefault) {
        user.addresses.forEach((a) => {
          a.isDefault = false;
        });
      }
      user.addresses.push(addr);
      return user.addresses;
    }
    return [];
  }
  if (addr.isDefault) {
    await sb
      .from("zovia_addresses")
      .update({ is_default: false })
      .eq("user_id", userId);
  }
  await sb.from("zovia_addresses").insert({
    id: addr.id,
    user_id: userId,
    label: addr.label,
    street: addr.street,
    city: addr.city,
    postal_code: addr.postalCode,
    country: addr.country,
    phone: addr.phone,
    is_default: addr.isDefault,
  });
  return repoListAddresses(userId);
}

export async function repoSetDefaultAddress(
  userId: string,
  addressId: string,
): Promise<AddressRecord[]> {
  const sb = getSupabaseAdmin();
  if (!sb) {
    const user = getStore().users.find((u) => u.id === userId);
    if (user) {
      user.addresses.forEach((a) => {
        a.isDefault = a.id === addressId;
      });
      return user.addresses;
    }
    return [];
  }
  await sb
    .from("zovia_addresses")
    .update({ is_default: false })
    .eq("user_id", userId);
  await sb
    .from("zovia_addresses")
    .update({ is_default: true })
    .eq("user_id", userId)
    .eq("id", addressId);
  return repoListAddresses(userId);
}

export async function repoDeleteAddress(
  userId: string,
  addressId: string,
): Promise<AddressRecord[]> {
  const sb = getSupabaseAdmin();
  if (!sb) {
    const user = getStore().users.find((u) => u.id === userId);
    if (user) {
      user.addresses = user.addresses.filter((a) => a.id !== addressId);
      return user.addresses;
    }
    return [];
  }
  await sb
    .from("zovia_addresses")
    .delete()
    .eq("user_id", userId)
    .eq("id", addressId);
  return repoListAddresses(userId);
}
