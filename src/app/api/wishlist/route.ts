import { ApiError, handleApiError, ok, parseJsonBody } from "@/server/http";
import {
  repoGetProduct,
  repoGetWishlistIds,
  repoListProducts,
  repoToggleWishlist,
} from "@/server/repo";
import { getSessionUser } from "@/server/session";
import { getDefaultCartKey } from "@/server/store";

export async function GET() {
  try {
    const user = await getSessionUser();
    const key = getDefaultCartKey(user?.id ?? null);
    const [ids, products] = await Promise.all([
      repoGetWishlistIds(key),
      repoListProducts(),
    ]);
    const items = products.filter((p) => ids.includes(p.id));
    return ok({ ids, items });
  } catch (err) {
    return handleApiError(err);
  }
}

interface WishlistBody {
  productId?: string;
}

export async function POST(req: Request) {
  try {
    const body = await parseJsonBody<WishlistBody>(req);
    const productId = body.productId?.trim() ?? "";
    const product = await repoGetProduct(productId);
    if (!product) {
      throw new ApiError(404, "PRODUCT_NOT_FOUND", "Product not found.");
    }

    const user = await getSessionUser();
    const key = getDefaultCartKey(user?.id ?? null);
    const result = await repoToggleWishlist(key, productId);

    return ok(result);
  } catch (err) {
    return handleApiError(err);
  }
}
