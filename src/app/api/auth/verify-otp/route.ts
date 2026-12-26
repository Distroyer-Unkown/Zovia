import { ApiError, handleApiError, ok, parseJsonBody } from "@/server/http";
import {
  sendLoginConfirmationEmail,
  sendWelcomeEmail,
} from "@/server/mailer";
import {
  repoFindOtpChallenge,
  repoFindUserByIdentifier,
  repoMarkOtpVerified,
} from "@/server/repo";
import { attachSessionCookie } from "@/server/session";
import { toPublicUser } from "@/server/store";

interface VerifyOtpBody {
  challengeId?: string;
  identifier?: string;
  code?: string;
}

export async function POST(req: Request) {
  try {
    const body = await parseJsonBody<VerifyOtpBody>(req);
    const code = body.code?.trim() ?? "";
    const identifier = body.identifier?.trim().toLowerCase();

    if (!/^\d{6}$/.test(code)) {
      throw new ApiError(
        400,
        "INVALID_OTP_FORMAT",
        "Verification code must be a 6-digit number.",
      );
    }

    const challenge = await repoFindOtpChallenge(body.challengeId, identifier);

    if (!challenge) {
      throw new ApiError(
        404,
        "OTP_NOT_FOUND",
        "No active verification code found. Please request a new OTP.",
      );
    }

    if (challenge.verified) {
      throw new ApiError(
        400,
        "OTP_ALREADY_USED",
        "This verification code has already been used. Please request a new one.",
      );
    }

    if (challenge.expiresAt < Date.now()) {
      throw new ApiError(410, "OTP_EXPIRED", "Verification code expired.");
    }

    if (challenge.code !== code) {
      throw new ApiError(401, "INVALID_OTP", "Incorrect verification code.");
    }

    await repoMarkOtpVerified(challenge.id);

    const targetEmail = challenge.identifier;
    const user = await repoFindUserByIdentifier(targetEmail);

    if (!user) {
      throw new ApiError(404, "USER_NOT_FOUND", "User account not found.");
    }

    const confirmationEmail =
      challenge?.purpose === "register"
        ? await sendWelcomeEmail({ to: user.email, name: user.name })
        : await sendLoginConfirmationEmail({ to: user.email, name: user.name });

    const res = ok({
      verified: true,
      confirmationEmail,
      user: toPublicUser(user),
    });
    attachSessionCookie(res, user);
    return res;
  } catch (err) {
    return handleApiError(err);
  }
}
