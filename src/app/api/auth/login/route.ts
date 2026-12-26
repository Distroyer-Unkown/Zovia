import { randomUUID } from "node:crypto";
import { generateNumericOtp, verifyPassword } from "@/server/crypto";
import { ApiError, handleApiError, ok, parseJsonBody } from "@/server/http";
import { sendLoginConfirmationEmail, sendOtpEmail } from "@/server/mailer";
import { repoFindUserByIdentifier, repoSaveOtpChallenge } from "@/server/repo";
import { attachSessionCookie } from "@/server/session";
import { sendOtpSms } from "@/server/sms";
import { toPublicUser } from "@/server/store";

interface LoginBody {
  identifier?: string;
  password?: string;
}

export async function POST(req: Request) {
  try {
    const body = await parseJsonBody<LoginBody>(req);
    const identifier = body.identifier?.trim().toLowerCase() ?? "";
    const password = body.password ?? "";

    if (!identifier || !password) {
      throw new ApiError(
        400,
        "VALIDATION_ERROR",
        "Email/mobile and password are required.",
      );
    }

    const user = await repoFindUserByIdentifier(identifier);

    if (!user || !verifyPassword(password, user.passwordHash)) {
      throw new ApiError(
        401,
        "INVALID_CREDENTIALS",
        "Invalid email/mobile or password.",
      );
    }

    if (user.twoFactorEnabled) {
      const challengeId = `chl_${randomUUID()}`;
      const otpCode = generateNumericOtp(6);
      await repoSaveOtpChallenge({
        id: challengeId,
        identifier: user.email,
        code: otpCode,
        purpose: "login-2fa",
        expiresAt: Date.now() + 5 * 60 * 1000,
        verified: false,
      });
      const [emailDelivery, smsDelivery] = await Promise.all([
        sendOtpEmail({
          to: user.email,
          code: otpCode,
          purpose: "login-2fa",
        }),
        sendOtpSms({
          to: user.phone,
          code: otpCode,
        }),
      ]);

      return ok({
        requiresTwoFactor: true,
        challengeId,
        emailDelivery,
        smsDelivery,
        ...(emailDelivery === "sandbox" && smsDelivery === "sandbox"
          ? { devOtpPreview: otpCode }
          : {}),
        user: toPublicUser(user),
      });
    }

    const confirmationEmail = await sendLoginConfirmationEmail({
      to: user.email,
      name: user.name,
    });

    const res = ok({
      requiresTwoFactor: false,
      confirmationEmail,
      user: toPublicUser(user),
    });
    attachSessionCookie(res, user);
    return res;
  } catch (err) {
    return handleApiError(err);
  }
}
