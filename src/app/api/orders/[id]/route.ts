import { ApiError, handleApiError, ok } from "@/server/http";
import { getPublicRazorpayKeyId } from "@/server/razorpay";
import { repoGetOrder } from "@/server/repo";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const order = await repoGetOrder(id);

    if (!order) {
      throw new ApiError(404, "ORDER_NOT_FOUND", `Order "${id}" not found.`);
    }

    return ok({
      order,
      razorpayKeyId: getPublicRazorpayKeyId(),
    });
  } catch (err) {
    return handleApiError(err);
  }
}
