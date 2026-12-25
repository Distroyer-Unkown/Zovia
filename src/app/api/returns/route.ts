import { randomInt } from "node:crypto";
import { ApiError, handleApiError, ok, parseJsonBody } from "@/server/http";
import {
  repoCreateReturn,
  repoFindUserById,
  repoGetOrder,
  repoListOrders,
  repoListReturns,
} from "@/server/repo";
import { getSessionUser } from "@/server/session";
import type { RefundMethodId, ReturnRecord } from "@/server/types";

export async function GET() {
  try {
    const user =
      (await getSessionUser()) ?? (await repoFindUserById("usr_aarav_01"));
    const returns = user ? await repoListReturns(user.id) : [];
    return ok({ returns });
  } catch (err) {
    return handleApiError(err);
  }
}

interface CreateReturnBody {
  orderId?: string;
  productId?: string;
  reason?: string;
  description?: string;
  refundMethod?: RefundMethodId;
}

export async function POST(req: Request) {
  try {
    const body = await parseJsonBody<CreateReturnBody>(req);
    const reason = body.reason?.trim() ?? "";
    const description = body.description?.trim() ?? "";

    if (!reason || !description) {
      throw new ApiError(
        400,
        "VALIDATION_ERROR",
        "Return reason and detailed description are required.",
      );
    }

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

    const item =
      order.items.find((i) => i.productId === body.productId) ?? order.items[0];
    if (!item) {
      throw new ApiError(404, "ITEM_NOT_FOUND", "Order item not found.");
    }

    const refundMethod: RefundMethodId =
      body.refundMethod === "credit" ? "credit" : "upi";

    const returnRecord: ReturnRecord = {
      id: `RET-${randomInt(10000, 99999)}`,
      orderId: order.id,
      userId: user.id,
      productId: item.productId,
      productTitle: item.title,
      reason,
      description,
      refundMethod,
      refundAmountInr: item.unitPriceInr,
      status: "pickup_scheduled",
      pickupWindow: "Scheduled Dec 26, 10 AM–1 PM",
      createdAt: new Date().toISOString(),
    };

    await repoCreateReturn(returnRecord);
    return ok({ returnRequest: returnRecord }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
