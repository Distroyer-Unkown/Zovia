import { randomUUID } from "node:crypto";
import { ApiError, handleApiError, ok } from "@/server/http";
import { getSupabaseAdmin } from "@/server/supabase";

const BUCKET = "zovia-uploads";
const MAX_BYTES = 10 * 1024 * 1024; // 10 MB
const ALLOWED_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/svg+xml",
]);

function extForMime(mime: string): string {
  switch (mime) {
    case "image/png":
      return "png";
    case "image/webp":
      return "webp";
    case "image/svg+xml":
      return "svg";
    default:
      return "jpg";
  }
}

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const rawFolder = formData.get("folder");
    const folder = rawFolder === "returns" ? "returns" : "products";

    if (!(file instanceof File)) {
      throw new ApiError(400, "MISSING_FILE", "An image file is required.");
    }

    if (!ALLOWED_TYPES.has(file.type)) {
      throw new ApiError(
        415,
        "UNSUPPORTED_MEDIA_TYPE",
        "Only PNG, JPG, WebP, and SVG images are supported.",
      );
    }

    if (file.size > MAX_BYTES) {
      throw new ApiError(
        413,
        "FILE_TOO_LARGE",
        "Image must be 10 MB or smaller.",
      );
    }

    const sb = getSupabaseAdmin();
    if (!sb) {
      return ok(
        {
          url: "/images/product-headphones.svg",
          path: `${folder}/fallback.svg`,
          name: file.name,
          storage: "fallback",
        },
        201,
      );
    }

    const ext = extForMime(file.type);
    const objectPath = `${folder}/${randomUUID()}.${ext}`;
    const bytes = Buffer.from(await file.arrayBuffer());

    const { error } = await sb.storage.from(BUCKET).upload(objectPath, bytes, {
      contentType: file.type,
      upsert: false,
    });

    if (error) {
      throw new ApiError(
        502,
        "STORAGE_UPLOAD_FAILED",
        `Upload failed: ${error.message}`,
      );
    }

    const { data: pub } = sb.storage.from(BUCKET).getPublicUrl(objectPath);

    return ok(
      {
        url: pub.publicUrl,
        path: objectPath,
        name: file.name,
        storage: "supabase",
      },
      201,
    );
  } catch (err) {
    return handleApiError(err);
  }
}
