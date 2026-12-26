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
import { sendOtpSms } from "@/server/sms";
import { toPublicUser } from "@/server/store";
import type { UserRecord } from "@/server/types";

interface RegisterBody {
  name?: string;
  email?: string;
  phone?: string;
  password?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?[0-9\s-]{8,18}$/;

export async function POST(req: Request) {
  try {
    const body = await parseJsonBody<RegisterBody>(req);
    const name = body.name?.trim() ?? "";
    const email = body.email?.trim().toLowerCase() ?? "";
    const phone = body.phone?.trim() ?? "";
    const password = body.password || "ZoviaSecure#2026";

    if (!name || !email || !phone) {
      throw new ApiError(
        400,
        "VALIDATION_ERROR",
        "Full name, email address, and mobile number are required.",
      );
    }

    if (!EMAIL_RE.test(email)) {
      throw new ApiError(
        400,
        "INVALID_EMAIL",
        "Please enter a valid email address.",
      );
    }

    if (!PHONE_RE.test(phone)) {
      throw new ApiError(
        400,
        "INVALID_PHONE",
        "Please enter a valid mobile number with country code (e.g. +91 98450 11223).",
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

    const [existingByEmail, existingByPhone] = await Promise.all([
      repoFindUserByIdentifier(email),
      repoFindUserByIdentifier(phone),
    ]);

    if (existingByEmail || existingByPhone) {
      throw new ApiError(
        409,
        "DUPLICATE_ACCOUNT",
        `Account already exists for ${existingByEmail ? email : phone}.`,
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

    const [emailDelivery, smsDelivery] = await Promise.all([
      sendOtpEmail({
        to: email,
        code: otpCode,
        purpose: "register",
      }),
      sendOtpSms({
        to: phone,
        code: otpCode,
      }),
    ]);

    return ok(
      {
        challengeId,
        otpExpiresInSeconds: 300,
        emailDelivery,
        smsDelivery,
        ...(emailDelivery === "sandbox" && smsDelivery === "sandbox"
          ? { devOtpPreview: otpCode }
          : {}),
        user: toPublicUser(newUser),
      },
      201,
    );
  } catch (err) {
    return handleApiError(err);
  }
}
