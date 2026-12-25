import { handleApiError, ok } from "@/server/http";
import {
  repoGetSeller,
  repoListOrders,
  repoListProducts,
} from "@/server/repo";

export async function GET() {
  try {
    const [seller, products, orders] = await Promise.all([
      repoGetSeller(),
      repoListProducts(),
      repoListOrders("usr_aarav_01"),
    ]);

    const recentOrders = orders.slice(0, 10).map((o) => ({
      id: o.id,
      product: o.items[0]?.title ?? "Catalog Item",
      destination: `${o.address.city}, ${
        o.address.country === "India" ? "IN" : o.address.country
      }`,
      amountInr: o.totalInr,
      status: o.status,
    }));

    return ok({
      seller,
      activeProducts: products.length,
      recentOrders,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
