import {
  createSellerCoupon,
  deleteSellerCoupon,
  listSellerCoupons,
} from "@/server/coupons";
import { ApiError, handleApiError, ok, parseJsonBody } from "@/server/http";
import { VALID_COUPONS } from "@/server/pricing";
import { repoGetSeller } from "@/server/repo";

interface CreateCouponBody {
  code?: string;
  discountPercent?: number;
  productIds?: string[];
}

export async function GET() {
  try {
    const coupons = await listSellerCoupons();
    return ok({ coupons });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  try {
    const body = await parseJsonBody<CreateCouponBody>(req);
    const code = (body.code ?? "").trim().toUpperCase();
    const discountPercent = Number(body.discountPercent ?? 0);
    const productIds = Array.isArray(body.productIds)
      ? body.productIds.filter((id) => typeof id === "string" && id.trim())
      : [];

    if (!/^[A-Z0-9_-]{3,20}$/.test(code)) {
      throw new ApiError(
        400,
        "INVALID_COUPON_CODE",
        "Coupon code must be 3–20 letters/numbers (e.g. STUDIO15).",
      );
    }

    if (VALID_COUPONS[code]) {
      throw new ApiError(
        409,
        "RESERVED_COUPON",
        `"${code}" is a platform-wide coupon. Choose a unique seller code.`,
      );
    }

    if (!Number.isFinite(discountPercent) || discountPercent < 5 || discountPercent > 70) {
      throw new ApiError(
        400,
        "INVALID_DISCOUNT",
        "Discount percentage must be between 5% and 70%.",
      );
    }

    if (productIds.length === 0) {
      throw new ApiError(
        400,
        "MISSING_PRODUCTS",
        "Select at least one of your products for this coupon.",
      );
    }

    const seller = await repoGetSeller();
    try {
      const coupon = await createSellerCoupon({
        code,
        discountPercent: Math.round(discountPercent),
        productIds,
        sellerName: seller.name,
      });
      return ok({ coupon }, 201);
    } catch (err) {
      throw new ApiError(
        409,
        "DUPLICATE_COUPON",
        err instanceof Error ? err.message : "Could not create coupon.",
      );
    }
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id")?.trim();
    if (!id) {
      throw new ApiError(400, "VALIDATION_ERROR", "Coupon id is required.");
    }
    await deleteSellerCoupon(id);
    return ok({ deleted: true });
  } catch (err) {
    return handleApiError(err);
  }
}
