import { findSellerCouponByCode } from "@/server/coupons";
import { ApiError, handleApiError, ok, parseJsonBody } from "@/server/http";
import { calculateOrderTotals, VALID_COUPONS } from "@/server/pricing";
import { repoGetCart, repoListProducts, repoSaveCart } from "@/server/repo";
import { getSessionUser } from "@/server/session";
import { getDefaultCartKey } from "@/server/store";

interface CouponBody {
  code?: string | null;
}

export async function POST(req: Request) {
  try {
    const body = await parseJsonBody<CouponBody>(req);
    const rawCode = body.code?.trim().toUpperCase() || null;

    const globalCoupon = rawCode ? VALID_COUPONS[rawCode] : null;
    const sellerCoupon =
      rawCode && !globalCoupon ? await findSellerCouponByCode(rawCode) : null;

    if (rawCode && !globalCoupon && !sellerCoupon) {
      throw new ApiError(
        422,
        "INVALID_COUPON",
        `Coupon "${rawCode}" is not valid. Try SAVE20, FREESHIP, or a seller promo code.`,
      );
    }

    const user = await getSessionUser();
    const key = getDefaultCartKey(user?.id ?? null);
    const [cart, products] = await Promise.all([
      repoGetCart(key),
      repoListProducts(),
    ]);

    const subtotalInr = cart.items.reduce((sum, ci) => {
      const product = products.find((p) => p.id === ci.productId);
      return sum + (product ? product.priceInr * ci.qty : 0);
    }, 0);

    const eligibleSubtotalInr = sellerCoupon
      ? cart.items.reduce((sum, ci) => {
          if (!sellerCoupon.productIds.includes(ci.productId)) return sum;
          const product = products.find((p) => p.id === ci.productId);
          return sum + (product ? product.priceInr * ci.qty : 0);
        }, 0)
      : subtotalInr;

    if (sellerCoupon && eligibleSubtotalInr <= 0) {
      throw new ApiError(
        422,
        "COUPON_NOT_APPLICABLE",
        `Coupon "${rawCode}" applies only to ${sellerCoupon.sellerName}'s selected products, which are not in your cart.`,
      );
    }

    cart.couponCode = rawCode;
    await repoSaveCart(key, cart);

    const totals = calculateOrderTotals({
      subtotalInr,
      couponCode: cart.couponCode,
      sellerCoupon,
      eligibleSubtotalInr,
    });

    return ok({
      applied: Boolean(rawCode),
      description: globalCoupon
        ? globalCoupon.description
        : sellerCoupon
          ? sellerCoupon.description
          : null,
      ...totals,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
