import { cookies } from "next/headers";
import type { NextResponse } from "next/server";
import { signSessionToken, verifySessionToken } from "./crypto";
import { ApiError } from "./http";
import { repoFindUserById } from "./repo";
import type { UserRecord } from "./types";

export const SESSION_COOKIE_NAME = "zovia_session";

export async function getSessionUser(): Promise<UserRecord | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const payload = verifySessionToken(token);
  if (!payload) return null;

  return repoFindUserById(payload.sub);
}

export async function requireSessionUser(): Promise<UserRecord> {
  const user = await getSessionUser();
  if (!user) {
    throw new ApiError(
      401,
      "UNAUTHORIZED",
      "Authentication is required for this action.",
    );
  }
  return user;
}

export function attachSessionCookie(
  res: NextResponse,
  user: Pick<UserRecord, "id" | "email">,
) {
  const token = signSessionToken(user.id, user.email);
  res.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export function clearSessionCookie(res: NextResponse) {
  res.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}
