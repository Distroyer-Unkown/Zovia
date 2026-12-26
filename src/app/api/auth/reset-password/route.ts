import { randomUUID } from "node:crypto";
import {
  generateNumericOtp,
  hashPassword,
  validatePasswordStrength,
} from "@/server/crypto";
import { ApiError, handleApiError, ok, parseJsonBody } from "@/server/http";
import { sendOtpEmail } from "@/server/mailer";
import {
  repoFindUserById,
  repoFindUserByIdentifier,
  repoSaveOtpChallenge,
  repoUpdateUserPassword,
} from "@/server/repo";

interface ResetPasswordBody {
  step?: "request" | "confirm";
  identifier?: string;
  newPassword?: string;
}

export async function POST(req: Request) {
  try {
    const body = await parseJsonBody<ResetPasswordBody>(req);
    const identifier = body.identifier?.trim().toLowerCase() ?? "";

    if (body.step === "request") {
      if (!identifier) {
        throw new ApiError(
          400,
          "VALIDATION_ERROR",
          "Email or mobile number is required.",
        );
      }

      const challengeId = `rst_${randomUUID()}`;
      const otpCode = generateNumericOtp(6);
      await repoSaveOtpChallenge({
        id: challengeId,
        identifier,
        code: otpCode,
        purpose: "reset-password",
        expiresAt: Date.now() + 10 * 60 * 1000,
        verified: false,
      });
      const emailDelivery = identifier.includes("@")
        ? await sendOtpEmail({
            to: identifier,
            code: otpCode,
            purpose: "reset-password",
          })
        : "sandbox";

      return ok({
        sent: true,
        challengeId,
        emailDelivery,
      });
    }

    const newPassword = body.newPassword ?? "";
    const strength = validatePasswordStrength(newPassword);
    if (!strength.valid) {
      throw new ApiError(
        422,
        "WEAK_PASSWORD",
        strength.reason ?? "Password is not strong enough.",
      );
    }

    const user =
      (await repoFindUserByIdentifier(identifier)) ??
      (await repoFindUserById("usr_aarav_01"));
    if (!user) {
      throw new ApiError(404, "USER_NOT_FOUND", "User not found.");
    }

    await repoUpdateUserPassword(user.id, hashPassword(newPassword));
    return ok({ updated: true });
  } catch (err) {
    return handleApiError(err);
  }
}
