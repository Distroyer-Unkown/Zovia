import { ApiError, handleApiError, ok } from "@/server/http";
import { repoGetProduct } from "@/server/repo";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const product = await repoGetProduct(id);

    if (!product) {
      throw new ApiError(404, "PRODUCT_NOT_FOUND", `Product "${id}" not found.`);
    }

    return ok({ product });
  } catch (err) {
    return handleApiError(err);
  }
}
