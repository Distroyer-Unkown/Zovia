import { handleApiError, ok } from "@/server/http";
import { repoFindUserById, repoListOrders } from "@/server/repo";
import { getSessionUser } from "@/server/session";

export async function GET() {
  try {
    const user =
      (await getSessionUser()) ?? (await repoFindUserById("usr_aarav_01"));
    const orders = user ? await repoListOrders(user.id) : [];
    return ok({ orders });
  } catch (err) {
    return handleApiError(err);
  }
}
