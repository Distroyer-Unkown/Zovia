import { randomUUID } from "node:crypto";
import { findSellerCouponByCode } from "@/server/coupons";
import { ApiError, handleApiError, ok, parseJsonBody } from "@/server/http";
import { calculateOrderTotals } from "@/server/pricing";
import {
  repoGetCart,
  repoGetProduct,
  repoGetProductsByIds,
  repoRemoveCartItem,
  repoUpsertCartItem,
} from "@/server/repo";
import { getSessionUser } from "@/server/session";
import { getDefaultCartKey } from "@/server/store";

async function hydrateCart(userKey: string) {
  const cart = await repoGetCart(userKey);
  const productIds = Array.from(new Set(cart.items.map((i) => i.productId)));
  const products = await repoGetProductsByIds(productIds);

  const items = cart.items
    .map((ci) => {
      const product = products.find((p) => p.id === ci.productId);
      if (!product) return null;
      return {
        id: ci.id,
        productId: ci.productId,
        title: product.title,
        maker: product.maker,
        location: product.location,
        variant: ci.variant,
        unitPriceInr: product.priceInr,
        qty: ci.qty,
        lineTotalInr: product.priceInr * ci.qty,
        image: product.image,
        imageAlt: product.imageAlt,
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  const subtotalInr = items.reduce((sum, i) => sum + i.lineTotalInr, 0);
  const sellerCoupon = cart.couponCode
    ? await findSellerCouponByCode(cart.couponCode)
    : null;
  const eligibleSubtotalInr = sellerCoupon
    ? items.reduce(
        (sum, i) =>
          sellerCoupon.productIds.includes(i.productId)
            ? sum + i.lineTotalInr
            : sum,
        0,
      )
    : subtotalInr;

  const totals = calculateOrderTotals({
    subtotalInr,
    couponCode: cart.couponCode,
    sellerCoupon,
    eligibleSubtotalInr,
  });

  return {
    items,
    totalQty: items.reduce((sum, i) => sum + i.qty, 0),
    ...totals,
  };
}

export async function GET() {
  try {
    const user = await getSessionUser();
    const key = getDefaultCartKey(user?.id ?? null);
    return ok(await hydrateCart(key));
  } catch (err) {
    return handleApiError(err);
  }
}

interface AddCartBody {
  productId?: string;
  variant?: string;
  qty?: number;
}

export async function POST(req: Request) {
  try {
    const body = await parseJsonBody<AddCartBody>(req);
    const productId = body.productId?.trim() ?? "";
    const qty = Math.max(1, Math.min(20, Number(body.qty ?? 1)));
    const variant = body.variant?.trim() || "Standard Edition";

    const [product, user] = await Promise.all([
      repoGetProduct(productId),
      getSessionUser(),
    ]);
    if (!product) {
      throw new ApiError(404, "PRODUCT_NOT_FOUND", "Product not found.");
    }

    const key = getDefaultCartKey(user?.id ?? null);
    const cart = await repoGetCart(key);

    const existing = cart.items.find(
      (i) => i.productId === productId && i.variant === variant,
    );
    if (existing) {
      const nextQty = Math.min(20, existing.qty + qty);
      await repoUpsertCartItem(
        key,
        { id: existing.id, productId, variant, qty: nextQty },
        true,
      );
    } else {
      await repoUpsertCartItem(
        key,
        {
          id: `ci-${randomUUID().slice(0, 8)}`,
          productId,
          variant,
          qty,
        },
        false,
      );
    }

    return ok(await hydrateCart(key), 201);
  } catch (err) {
    return handleApiError(err);
  }
}

interface PatchCartBody {
  itemId?: string;
  qty?: number;
}

export async function PATCH(req: Request) {
  try {
    const body = await parseJsonBody<PatchCartBody>(req);
    const itemId = body.itemId?.trim() ?? "";
    const qty = Number(body.qty);

    if (!itemId || Number.isNaN(qty)) {
      throw new ApiError(
        400,
        "VALIDATION_ERROR",
        "itemId and numeric qty are required.",
      );
    }

    const user = await getSessionUser();
    const key = getDefaultCartKey(user?.id ?? null);
    const cart = await repoGetCart(key);
    const target = cart.items.find((i) => i.id === itemId);

    if (qty <= 0) {
      await repoRemoveCartItem(key, itemId);
    } else {
      if (!target) {
        throw new ApiError(404, "CART_ITEM_NOT_FOUND", "Cart item not found.");
      }
      await repoUpsertCartItem(
        key,
        {
          id: target.id,
          productId: target.productId,
          variant: target.variant,
          qty: Math.min(20, qty),
        },
        true,
      );
    }

    return ok(await hydrateCart(key));
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const itemId = searchParams.get("itemId") ?? undefined;

    const user = await getSessionUser();
    const key = getDefaultCartKey(user?.id ?? null);
    await repoRemoveCartItem(key, itemId);

    return ok(await hydrateCart(key));
  } catch (err) {
    return handleApiError(err);
  }
}
