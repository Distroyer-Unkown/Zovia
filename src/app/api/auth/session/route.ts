import { handleApiError, ok } from "@/server/http";
import { clearSessionCookie, getSessionUser } from "@/server/session";
import { toPublicUser } from "@/server/store";

export async function GET() {
  try {
    const user = await getSessionUser();
    return ok({ user: user ? toPublicUser(user) : null });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE() {
  const res = ok({ signedOut: true });
  clearSessionCookie(res);
  return res;
}
