import { randomUUID } from "node:crypto";
import { ApiError, handleApiError, ok, parseJsonBody } from "@/server/http";
import {
  repoAddAddress,
  repoDeleteAddress,
  repoFindUserById,
  repoListAddresses,
  repoSetDefaultAddress,
} from "@/server/repo";
import { getSessionUser } from "@/server/session";
import type { AddressRecord } from "@/server/types";

async function resolveUserId(): Promise<string> {
  const user =
    (await getSessionUser()) ?? (await repoFindUserById("usr_aarav_01"));
  if (!user) {
    throw new ApiError(404, "USER_NOT_FOUND", "User not found.");
  }
  return user.id;
}

export async function GET() {
  try {
    const userId = await resolveUserId();
    const addresses = await repoListAddresses(userId);
    return ok({ addresses });
  } catch (err) {
    return handleApiError(err);
  }
}

interface AddAddressBody {
  label?: string;
  street?: string;
  city?: string;
  postalCode?: string;
  country?: string;
  phone?: string;
  isDefault?: boolean;
}

export async function POST(req: Request) {
  try {
    const body = await parseJsonBody<AddAddressBody>(req);
    const label = body.label?.trim() ?? "";
    const street = body.street?.trim() ?? "";
    const city = body.city?.trim() ?? "";
    const postalCode = body.postalCode?.trim() ?? "";
    const country = body.country?.trim() || "India";
    const phone = body.phone?.trim() ?? "";

    if (!label || !street || !city || !postalCode || !phone) {
      throw new ApiError(
        400,
        "VALIDATION_ERROR",
        "Label, street, city, postal code, and phone are required.",
      );
    }

    const userId = await resolveUserId();
    const addr: AddressRecord = {
      id: `addr_${randomUUID().slice(0, 8)}`,
      label,
      street,
      city,
      postalCode,
      country,
      phone,
      isDefault: Boolean(body.isDefault),
    };

    const addresses = await repoAddAddress(userId, addr);
    return ok({ addresses }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}

interface PatchAddressBody {
  addressId?: string;
}

export async function PATCH(req: Request) {
  try {
    const body = await parseJsonBody<PatchAddressBody>(req);
    const addressId = body.addressId?.trim() ?? "";
    if (!addressId) {
      throw new ApiError(400, "VALIDATION_ERROR", "addressId is required.");
    }
    const userId = await resolveUserId();
    const addresses = await repoSetDefaultAddress(userId, addressId);
    return ok({ addresses });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const addressId = searchParams.get("addressId")?.trim() ?? "";
    if (!addressId) {
      throw new ApiError(400, "VALIDATION_ERROR", "addressId is required.");
    }
    const userId = await resolveUserId();
    const addresses = await repoDeleteAddress(userId, addressId);
    return ok({ addresses });
  } catch (err) {
    return handleApiError(err);
  }
}
