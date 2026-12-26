import { randomUUID } from "node:crypto";
import {
  generateNumericOtp,
  hashPassword,
  validatePasswordStrength,
} from "@/server/crypto";
import { ApiError, handleApiError, ok, parseJsonBody } from "@/server/http";
import { sendOtpEmail } from "@/server/mailer";
import {
  repoFindOtpChallenge,
  repoFindUserByIdentifier,
  repoMarkOtpVerified,
  repoSaveOtpChallenge,
  repoUpdateUserPassword,
} from "@/server/repo";
import { sendOtpSms } from "@/server/sms";

interface ResetPasswordBody {
  step?: "request" | "confirm";
  identifier?: string;
  challengeId?: string;
  code?: string;
  newPassword?: string;
}

export async function POST(req: Request) {
  try {
    const body = await parseJsonBody<ResetPasswordBody>(req);
    const identifier = body.identifier?.trim() ?? "";

    if (body.step === "request") {
      if (!identifier) {
        throw new ApiError(
          400,
          "VALIDATION_ERROR",
          "Email or mobile number is required.",
        );
      }

      const user = await repoFindUserByIdentifier(identifier);
      if (!user) {
        throw new ApiError(
          404,
          "USER_NOT_FOUND",
          "No Zovia account found with that email or mobile number.",
        );
      }

      const challengeId = `rst_${randomUUID()}`;
      const otpCode = generateNumericOtp(6);
      await repoSaveOtpChallenge({
        id: challengeId,
        identifier: user.email,
        code: otpCode,
        purpose: "reset-password",
        expiresAt: Date.now() + 10 * 60 * 1000,
        verified: false,
      });

      const [emailDelivery, smsDelivery] = await Promise.all([
        sendOtpEmail({
          to: user.email,
          code: otpCode,
          purpose: "reset-password",
        }),
        sendOtpSms({
          to: user.phone,
          code: otpCode,
        }),
      ]);

      return ok({
        sent: true,
        challengeId,
        emailDelivery,
        smsDelivery,
        ...(emailDelivery === "sandbox" && smsDelivery === "sandbox"
          ? { devOtpPreview: otpCode }
          : {}),
      });
    }

    const code = body.code?.trim() ?? "";
    if (!/^\d{6}$/.test(code)) {
      throw new ApiError(
        400,
        "INVALID_OTP_FORMAT",
        "Enter the 6-digit verification code sent to your email or mobile.",
      );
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

    const user = await repoFindUserByIdentifier(identifier);
    if (!user) {
      throw new ApiError(404, "USER_NOT_FOUND", "User not found.");
    }

    const challenge = await repoFindOtpChallenge(body.challengeId, user.email);
    if (!challenge || challenge.purpose !== "reset-password") {
      throw new ApiError(
        404,
        "OTP_NOT_FOUND",
        "No active reset code found. Please request a new code.",
      );
    }
    if (challenge.verified) {
      throw new ApiError(
        400,
        "OTP_ALREADY_USED",
        "This reset code has already been used. Please request a new one.",
      );
    }
    if (challenge.expiresAt < Date.now()) {
      throw new ApiError(410, "OTP_EXPIRED", "Reset code expired. Request a new one.");
    }
    if (challenge.code !== code) {
      throw new ApiError(401, "INVALID_OTP", "Incorrect reset verification code.");
    }

    await repoMarkOtpVerified(challenge.id);
    await repoUpdateUserPassword(user.id, hashPassword(newPassword));
    return ok({ updated: true });
  } catch (err) {
    return handleApiError(err);
  }
}
