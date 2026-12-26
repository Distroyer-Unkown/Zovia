import { randomUUID } from "node:crypto";
import type { CatalogCategory, Product, SellerRegion } from "@/types";
import { ApiError, handleApiError, ok, parseJsonBody } from "@/server/http";
import {
  repoCreateProduct,
  repoGetSeller,
  repoListProducts,
} from "@/server/repo";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const q = (searchParams.get("q") ?? "").trim().toLowerCase();
    const categories = searchParams.getAll("category") as CatalogCategory[];
    const regions = searchParams.getAll("region") as SellerRegion[];
    const maxPriceInr = searchParams.get("maxPriceInr")
      ? Number(searchParams.get("maxPriceInr"))
      : null;
    const minRating = searchParams.get("minRating")
      ? Number(searchParams.get("minRating"))
      : 0;
    const sort = searchParams.get("sort") ?? "featured";
    const page = Math.max(1, Number(searchParams.get("page") ?? 1));
    const pageSize = Math.min(
      50,
      Math.max(1, Number(searchParams.get("pageSize") ?? 6)),
    );

    const allProducts = await repoListProducts();
    const filtered = allProducts.filter((p) => {
      if (categories.length > 0 && p.category && !categories.includes(p.category)) {
        return false;
      }
      if (regions.length > 0 && p.region && !regions.includes(p.region)) {
        return false;
      }
      if (
        maxPriceInr !== null &&
        !Number.isNaN(maxPriceInr) &&
        p.priceInr > maxPriceInr
      ) {
        return false;
      }
      if (!Number.isNaN(minRating) && p.rating < minRating) {
        return false;
      }
      if (q) {
        const hay =
          `${p.title} ${p.maker} ${p.location} ${p.category ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...filtered];
    if (sort === "price-asc") {
      sorted.sort((a, b) => a.priceInr - b.priceInr);
    } else if (sort === "price-desc") {
      sorted.sort((a, b) => b.priceInr - a.priceInr);
    } else if (sort === "rating") {
      sorted.sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
    }

    const total = sorted.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const safePage = Math.min(page, totalPages);
    const items = sorted.slice((safePage - 1) * pageSize, safePage * pageSize);

    return ok({
      items,
      pagination: {
        page: safePage,
        pageSize,
        total,
        totalPages,
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}

interface CreateProductBody {
  title?: string;
  priceInr?: number;
  category?: CatalogCategory;
  description?: string;
  image?: string;
}

export async function POST(req: Request) {
  try {
    const body = await parseJsonBody<CreateProductBody>(req);
    const title = body.title?.trim() ?? "";
    const priceInr = Number(body.priceInr ?? 0);

    if (!title || Number.isNaN(priceInr) || priceInr <= 0) {
      throw new ApiError(
        400,
        "VALIDATION_ERROR",
        "Product title and a positive INR price are required.",
      );
    }

    const seller = await repoGetSeller();
    const product: Product = {
      id: `cat-${randomUUID().slice(0, 8)}`,
      title,
      maker: seller.name,
      location: "Bengaluru",
      priceInr,
      description: body.description?.trim(),
      rating: 5.0,
      reviews: 1,
      tag: { kind: "free-ship" },
      image: body.image?.trim() || "/images/product-headphones.svg",
      imageAlt: title,
      category: body.category ?? "Audio & Electronics",
      region: "India",
    };

    await repoCreateProduct(product);
    return ok({ product }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
