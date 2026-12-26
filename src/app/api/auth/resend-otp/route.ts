import { randomUUID } from "node:crypto";
import { generateNumericOtp } from "@/server/crypto";
import { ApiError, handleApiError, ok, parseJsonBody } from "@/server/http";
import { sendOtpEmail } from "@/server/mailer";
import { repoFindUserByIdentifier, repoSaveOtpChallenge } from "@/server/repo";
import { sendOtpSms } from "@/server/sms";

interface ResendOtpBody {
  identifier?: string;
  purpose?: "register" | "login-2fa" | "reset-password";
}

export async function POST(req: Request) {
  try {
    const body = await parseJsonBody<ResendOtpBody>(req);
    const identifier = body.identifier?.trim().toLowerCase() ?? "";
    const purpose = body.purpose ?? "register";

    if (!identifier) {
      throw new ApiError(
        400,
        "VALIDATION_ERROR",
        "Email or mobile number is required to resend OTP.",
      );
    }

    const user = await repoFindUserByIdentifier(identifier);
    if (!user) {
      throw new ApiError(
        404,
        "USER_NOT_FOUND",
        "No account found for that email or mobile number.",
      );
    }

    const challengeId = `chl_${randomUUID()}`;
    const otpCode = generateNumericOtp(6);
    await repoSaveOtpChallenge({
      id: challengeId,
      identifier: user.email,
      code: otpCode,
      purpose,
      expiresAt: Date.now() + 5 * 60 * 1000,
      verified: false,
    });

    const [emailDelivery, smsDelivery] = await Promise.all([
      sendOtpEmail({
        to: user.email,
        code: otpCode,
        purpose,
      }),
      sendOtpSms({
        to: user.phone,
        code: otpCode,
      }),
    ]);

    return ok({
      challengeId,
      otpExpiresInSeconds: 300,
      emailDelivery,
      smsDelivery,
      ...(emailDelivery === "sandbox" && smsDelivery === "sandbox"
        ? { devOtpPreview: otpCode }
        : {}),
    });
  } catch (err) {
    return handleApiError(err);
  }
}
