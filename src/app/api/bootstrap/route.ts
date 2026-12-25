import { handleApiError, ok } from "@/server/http";
import { repoGetCart, repoGetWishlistIds } from "@/server/repo";
import { getSessionUser } from "@/server/session";
import { getDefaultCartKey } from "@/server/store";

export async function GET() {
  try {
    const user = await getSessionUser();
    const key = getDefaultCartKey(user?.id ?? null);

    const [cart, wishlistIds] = await Promise.all([
      repoGetCart(key),
      repoGetWishlistIds(key),
    ]);

    const cartCount = cart.items.reduce((sum, i) => sum + i.qty, 0);

    return ok({
      cartCount,
      wishlistCount: wishlistIds.length,
      wishlistIds,
      userName: user?.name ? user.name.split(" ")[0] : "Aarav",
    });
  } catch (err) {
    return handleApiError(err);
  }
}
