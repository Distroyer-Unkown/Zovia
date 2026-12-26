import { subscribePriceDropAlert } from "@/server/alerts";
import { ApiError, handleApiError, ok, parseJsonBody } from "@/server/http";
import { sendPriceAlertConfirmationEmail } from "@/server/mailer";
import { repoGetProduct } from "@/server/repo";
import { getSessionUser } from "@/server/session";

interface PriceAlertBody {
  productId?: string;
  email?: string;
}

export async function POST(req: Request) {
  try {
    const body = await parseJsonBody<PriceAlertBody>(req);
    const productId = body.productId?.trim() ?? "";
    if (!productId) {
      throw new ApiError(400, "VALIDATION_ERROR", "productId is required.");
    }

    const [product, user] = await Promise.all([
      repoGetProduct(productId),
      getSessionUser(),
    ]);

    if (!product) {
      throw new ApiError(404, "PRODUCT_NOT_FOUND", "Product not found.");
    }

    const email = body.email?.trim().toLowerCase() || user?.email;
    if (!email || !email.includes("@")) {
      throw new ApiError(
        400,
        "EMAIL_REQUIRED",
        "Enter an email address (or sign in) to receive price-drop alerts.",
      );
    }

    const alert = await subscribePriceDropAlert({
      productId: product.id,
      productTitle: product.title,
      email,
      currentPriceInr: product.priceInr,
    });

    const emailDelivery = await sendPriceAlertConfirmationEmail({
      to: email,
      productTitle: product.title,
      currentPriceInr: product.priceInr,
    });

    return ok({
      alert,
      emailDelivery,
      message:
        emailDelivery === "sent"
          ? `Price-drop alert confirmation emailed to ${email}`
          : `Price-drop alert saved for ${email}`,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
