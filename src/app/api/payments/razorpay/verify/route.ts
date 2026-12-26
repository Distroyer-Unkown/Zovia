import { randomInt } from "node:crypto";
import { ApiError, handleApiError, ok, parseJsonBody } from "@/server/http";
import { sendOrderConfirmationEmail } from "@/server/mailer";
import {
  isRazorpayConfigured,
  verifyRazorpaySignature,
} from "@/server/razorpay";
import {
  repoFindUserById,
  repoGetOrder,
  repoListOrders,
  repoSaveCart,
  repoUpdateOrderPayment,
} from "@/server/repo";
import { getSessionUser } from "@/server/session";
import { getDefaultCartKey } from "@/server/store";
import type { PaymentMethodId } from "@/server/types";

interface VerifyPaymentBody {
  orderId?: string;
  method?: PaymentMethodId;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
  simulateFailure?: boolean;
}

export async function POST(req: Request) {
  try {
    const body = await parseJsonBody<VerifyPaymentBody>(req);
    const user =
      (await getSessionUser()) ?? (await repoFindUserById("usr_aarav_01"));
    if (!user) {
      throw new ApiError(404, "USER_NOT_FOUND", "User not found.");
    }

    const order = body.orderId
      ? await repoGetOrder(body.orderId)
      : (await repoListOrders(user.id))[0] ?? null;

    if (!order) {
      throw new ApiError(404, "ORDER_NOT_FOUND", "Order not found.");
    }

    if (body.simulateFailure) {
      order.status = "payment_failed";
      order.updatedAt = new Date().toISOString();
      await repoUpdateOrderPayment(order);
      throw new ApiError(
        502,
        "GATEWAY_TIMEOUT",
        "Bank gateway timed out. Please retry or choose UPI for instant confirmation.",
      );
    }

    if (isRazorpayConfigured() && body.razorpaySignature) {
      const valid = verifyRazorpaySignature({
        razorpayOrderId: body.razorpayOrderId ?? order.razorpayOrderId,
        razorpayPaymentId: body.razorpayPaymentId ?? "",
        razorpaySignature: body.razorpaySignature,
      });
      if (!valid) {
        throw new ApiError(
          401,
          "INVALID_SIGNATURE",
          "Razorpay payment signature verification failed.",
        );
      }
    }

    const method: PaymentMethodId =
      body.method === "card" ||
      body.method === "wallet" ||
      body.method === "netbanking"
        ? body.method
        : "upi";

    order.status = "confirmed";
    order.paymentMethod = method;
    order.razorpayPaymentId =
      body.razorpayPaymentId ?? `pay_RzP${randomInt(100000, 999999)}`;
    order.awb = order.awb ?? `BLR-${randomInt(10000000, 99999999)}`;
    order.updatedAt = new Date().toISOString();

    await repoUpdateOrderPayment(order);

    const cartKey = getDefaultCartKey(user.id);
    await repoSaveCart(cartKey, { items: [], couponCode: null });

    const emailDelivery = await sendOrderConfirmationEmail({
      to: user.email,
      orderId: order.id,
      totalInr: order.totalInr,
      currency: order.currency,
      awb: order.awb,
    });

    return ok({
      verified: true,
      emailDelivery,
      order,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
