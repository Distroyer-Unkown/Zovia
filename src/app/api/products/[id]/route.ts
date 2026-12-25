import { ApiError, handleApiError, ok, parseJsonBody } from "@/server/http";
import {
  repoDeleteProduct,
  repoGetProduct,
  repoUpdateProduct,
} from "@/server/repo";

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

interface UpdateProductBody {
  priceInr?: number;
  title?: string;
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const body = await parseJsonBody<UpdateProductBody>(req);
    const patch: UpdateProductBody = {};

    if (body.priceInr !== undefined) {
      const price = Number(body.priceInr);
      if (Number.isNaN(price) || price <= 0) {
        throw new ApiError(
          400,
          "VALIDATION_ERROR",
          "priceInr must be a positive number.",
        );
      }
      patch.priceInr = price;
    }
    if (body.title !== undefined && body.title.trim()) {
      patch.title = body.title.trim();
    }

    const updated = await repoUpdateProduct(id, patch);
    if (!updated) {
      throw new ApiError(404, "PRODUCT_NOT_FOUND", `Product "${id}" not found.`);
    }

    return ok({ product: updated });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const deleted = await repoDeleteProduct(id);
    if (!deleted) {
      throw new ApiError(404, "PRODUCT_NOT_FOUND", `Product "${id}" not found.`);
    }
    return ok({ deleted: true, id });
  } catch (err) {
    return handleApiError(err);
  }
}
