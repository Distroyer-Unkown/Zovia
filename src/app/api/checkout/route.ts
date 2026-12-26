import { randomInt } from "node:crypto";
import type { CurrencyCode } from "@/types";
import {
  findSellerCouponByCode,
  recordSellerCouponRedemption,
} from "@/server/coupons";
import { ApiError, handleApiError, ok, parseJsonBody } from "@/server/http";
import { calculateOrderTotals } from "@/server/pricing";
import {
  createRazorpayOrder,
  getPublicRazorpayKeyId,
} from "@/server/razorpay";
import {
  repoCreateOrder,
  repoFindUserById,
  repoGetCart,
  repoListProducts,
} from "@/server/repo";
import { getSessionUser } from "@/server/session";
import { getDefaultCartKey } from "@/server/store";
import type {
  OrderItemRecord,
  OrderRecord,
  ShippingMethodId,
} from "@/server/types";

interface CheckoutBody {
  addressId?: string;
  shippingMethod?: ShippingMethodId;
  currency?: CurrencyCode;
  couponCode?: string | null;
}

export async function POST(req: Request) {
  try {
    const body = await parseJsonBody<CheckoutBody>(req);
    const shippingMethod: ShippingMethodId =
      body.shippingMethod === "priority" ? "priority" : "express";
    const currency: CurrencyCode =
      body.currency === "USD" || body.currency === "GBP" ? body.currency : "INR";

    const user =
      (await getSessionUser()) ?? (await repoFindUserById("usr_aarav_01"));
    if (!user) {
      throw new ApiError(404, "USER_NOT_FOUND", "User not found.");
    }

    const cartKey = getDefaultCartKey(user.id);
    const [cart, products] = await Promise.all([
      repoGetCart(cartKey),
      repoListProducts(),
    ]);

    if (!cart || cart.items.length === 0) {
      throw new ApiError(
        400,
        "EMPTY_CART",
        "Your cart is empty. Add items before checking out.",
      );
    }

    const address =
      user.addresses.find((a) => a.id === body.addressId) ?? user.addresses[0];
    if (!address) {
      throw new ApiError(
        400,
        "MISSING_ADDRESS",
        "A valid delivery address is required.",
      );
    }

    const orderItems: OrderItemRecord[] = [];
    for (const ci of cart.items) {
      const product = products.find((p) => p.id === ci.productId);
      if (!product) continue;
      orderItems.push({
        productId: product.id,
        title: product.title,
        maker: product.maker,
        variant: ci.variant,
        unitPriceInr: product.priceInr,
        qty: ci.qty,
        image: product.image,
      });
    }

    const subtotalInr = orderItems.reduce(
      (sum, i) => sum + i.unitPriceInr * i.qty,
      0,
    );
    const activeCouponCode =
      body.couponCode !== undefined ? body.couponCode : cart.couponCode;
    const sellerCoupon = activeCouponCode
      ? await findSellerCouponByCode(activeCouponCode)
      : null;
    const eligibleSubtotalInr = sellerCoupon
      ? orderItems.reduce(
          (sum, i) =>
            sellerCoupon.productIds.includes(i.productId)
              ? sum + i.unitPriceInr * i.qty
              : sum,
          0,
        )
      : subtotalInr;

    const totals = calculateOrderTotals({
      subtotalInr,
      couponCode: activeCouponCode,
      shippingMethod,
      sellerCoupon,
      eligibleSubtotalInr,
    });

    const now = new Date().toISOString();
    const num = randomInt(10000, 99999);
    const orderId = `ZOV-2026-${num}`;

    const rzpOrder = await createRazorpayOrder({
      amountInr: totals.totalInr,
      currency,
      receipt: orderId,
    });

    const order: OrderRecord = {
      id: orderId,
      userId: user.id,
      items: orderItems,
      address,
      shippingMethod,
      currency,
      ...totals,
      status: "pending_payment",
      razorpayOrderId: rzpOrder.id,
      createdAt: now,
      updatedAt: now,
    };

    await repoCreateOrder(order);

    if (sellerCoupon && totals.discountInr > 0) {
      await recordSellerCouponRedemption({
        code: sellerCoupon.code,
        discountInr: totals.discountInr,
        revenueInr: totals.totalInr,
      }).catch(() => {});
    }

    return ok(
      {
        order,
        razorpayKeyId: getPublicRazorpayKeyId(),
        razorpayMode: rzpOrder.mode,
      },
      201,
    );
  } catch (err) {
    return handleApiError(err);
  }
}
