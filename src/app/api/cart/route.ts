import { randomUUID } from "node:crypto";
import { ApiError, handleApiError, ok, parseJsonBody } from "@/server/http";
import { calculateOrderTotals } from "@/server/pricing";
import {
  repoGetCart,
  repoGetProduct,
  repoListProducts,
  repoSaveCart,
} from "@/server/repo";
import { getSessionUser } from "@/server/session";
import { getDefaultCartKey } from "@/server/store";

async function hydrateCart(userKey: string) {
  const [cart, products] = await Promise.all([
    repoGetCart(userKey),
    repoListProducts(),
  ]);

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
  const totals = calculateOrderTotals({
    subtotalInr,
    couponCode: cart.couponCode,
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

    const product = await repoGetProduct(productId);
    if (!product) {
      throw new ApiError(404, "PRODUCT_NOT_FOUND", "Product not found.");
    }

    const user = await getSessionUser();
    const key = getDefaultCartKey(user?.id ?? null);
    const cart = await repoGetCart(key);

    const existing = cart.items.find(
      (i) => i.productId === productId && i.variant === variant,
    );
    if (existing) {
      existing.qty = Math.min(20, existing.qty + qty);
    } else {
      cart.items.push({
        id: `ci-${randomUUID().slice(0, 8)}`,
        productId,
        variant,
        qty,
      });
    }

    await repoSaveCart(key, cart);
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

    if (qty <= 0) {
      cart.items = cart.items.filter((i) => i.id !== itemId);
    } else {
      const target = cart.items.find((i) => i.id === itemId);
      if (!target) {
        throw new ApiError(404, "CART_ITEM_NOT_FOUND", "Cart item not found.");
      }
      target.qty = Math.min(20, qty);
    }

    await repoSaveCart(key, cart);
    return ok(await hydrateCart(key));
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const itemId = searchParams.get("itemId");

    const user = await getSessionUser();
    const key = getDefaultCartKey(user?.id ?? null);
    const cart = await repoGetCart(key);

    cart.items = itemId ? cart.items.filter((i) => i.id !== itemId) : [];
    await repoSaveCart(key, cart);

    return ok(await hydrateCart(key));
  } catch (err) {
    return handleApiError(err);
  }
}
