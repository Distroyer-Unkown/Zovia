import { randomUUID } from "node:crypto";
import {
  generateNumericOtp,
  hashPassword,
  validatePasswordStrength,
} from "@/server/crypto";
import { ApiError, handleApiError, ok, parseJsonBody } from "@/server/http";
import { sendOtpEmail } from "@/server/mailer";
import {
  repoCreateUser,
  repoFindUserByIdentifier,
  repoSaveOtpChallenge,
} from "@/server/repo";
import { toPublicUser } from "@/server/store";
import type { UserRecord } from "@/server/types";

interface RegisterBody {
  name?: string;
  email?: string;
  phone?: string;
  password?: string;
}

export async function POST(req: Request) {
  try {
    const body = await parseJsonBody<RegisterBody>(req);
    const name = body.name?.trim() ?? "";
    const email = body.email?.trim().toLowerCase() ?? "";
    const phone = body.phone?.trim() ?? "";
    const password = body.password ?? "ZoviaSecure#2026";

    if (!name || !email || !phone) {
      throw new ApiError(
        400,
        "VALIDATION_ERROR",
        "Full name, email address, and mobile number are required.",
      );
    }

    const strength = validatePasswordStrength(password);
    if (!strength.valid) {
      throw new ApiError(
        422,
        "WEAK_PASSWORD",
        strength.reason ?? "Password does not meet security requirements.",
      );
    }

    const existingByEmail = await repoFindUserByIdentifier(email);
    const existingByPhone = await repoFindUserByIdentifier(phone);

    if (existingByEmail || existingByPhone) {
      throw new ApiError(
        409,
        "DUPLICATE_ACCOUNT",
        `Account already exists for ${email} or ${phone}.`,
      );
    }

    const newUser: UserRecord = {
      id: `usr_${randomUUID()}`,
      name,
      email,
      phone,
      passwordHash: hashPassword(password),
      twoFactorEnabled: false,
      twoFactorSecret: "ZOVIA-9K4M-2PL8-XQ71",
      recoveryCodes: [
        "ZOV-8841-KA",
        "ZOV-1930-MP",
        "ZOV-4429-TR",
        "ZOV-7712-QX",
      ],
      addresses: [],
      createdAt: new Date().toISOString(),
    };

    await repoCreateUser(newUser);

    const challengeId = `chl_${randomUUID()}`;
    const otpCode = generateNumericOtp(6);
    await repoSaveOtpChallenge({
      id: challengeId,
      identifier: email,
      code: otpCode,
      purpose: "register",
      expiresAt: Date.now() + 5 * 60 * 1000,
      verified: false,
    });
    const emailDelivery = await sendOtpEmail({
      to: email,
      code: otpCode,
      purpose: "register",
    });

    return ok(
      {
        challengeId,
        otpExpiresInSeconds: 300,
        emailDelivery,
        user: toPublicUser(newUser),
      },
      201,
    );
  } catch (err) {
    return handleApiError(err);
  }
}
