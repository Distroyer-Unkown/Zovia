import { ApiError, handleApiError, ok, parseJsonBody } from "@/server/http";
import { repoEnableUser2FA, repoFindUserById } from "@/server/repo";
import { getSessionUser } from "@/server/session";

interface TwoFactorBody {
  action?: "verify" | "enable";
  code?: string;
}

export async function GET() {
  try {
    const user =
      (await getSessionUser()) ?? (await repoFindUserById("usr_aarav_01"));
    if (!user) {
      throw new ApiError(404, "USER_NOT_FOUND", "User not found.");
    }
    return ok({
      enabled: user.twoFactorEnabled,
      setupKey: user.twoFactorSecret,
      recoveryCodes: user.recoveryCodes,
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  try {
    const body = await parseJsonBody<TwoFactorBody>(req);
    const user =
      (await getSessionUser()) ?? (await repoFindUserById("usr_aarav_01"));
    if (!user) {
      throw new ApiError(404, "USER_NOT_FOUND", "User not found.");
    }

    if (body.action === "enable") {
      await repoEnableUser2FA(user.id);
      return ok({
        enabled: true,
        setupKey: user.twoFactorSecret,
        recoveryCodes: user.recoveryCodes,
      });
    }

    const code = body.code?.trim() ?? "";
    if (!/^\d{6}$/.test(code) && !user.recoveryCodes.includes(code)) {
      throw new ApiError(
        400,
        "INVALID_2FA_CODE",
        "Enter a valid 6-digit authenticator code or recovery code.",
      );
    }

    return ok({
      verified: true,
      enabled: user.twoFactorEnabled,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
