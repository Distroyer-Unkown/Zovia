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

    if (rawCode && !VALID_COUPONS[rawCode]) {
      throw new ApiError(
        422,
        "INVALID_COUPON",
        `Coupon "${rawCode}" is not valid. Try SAVE20 or FREESHIP.`,
      );
    }

    const user = await getSessionUser();
    const key = getDefaultCartKey(user?.id ?? null);
    const [cart, products] = await Promise.all([
      repoGetCart(key),
      repoListProducts(),
    ]);

    cart.couponCode = rawCode;
    await repoSaveCart(key, cart);

    const subtotalInr = cart.items.reduce((sum, ci) => {
      const product = products.find((p) => p.id === ci.productId);
      return sum + (product ? product.priceInr * ci.qty : 0);
    }, 0);

    const totals = calculateOrderTotals({
      subtotalInr,
      couponCode: cart.couponCode,
    });

    return ok({
      applied: Boolean(rawCode),
      description: rawCode ? VALID_COUPONS[rawCode].description : null,
      ...totals,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
