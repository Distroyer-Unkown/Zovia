import { randomInt } from "node:crypto";
import { ApiError, handleApiError, ok, parseJsonBody } from "@/server/http";
import { repoCreateSupportTicket } from "@/server/repo";
import type { SupportTicket } from "@/server/types";

interface SupportBody {
  name?: string;
  email?: string;
  message?: string;
}

export async function POST(req: Request) {
  try {
    const body = await parseJsonBody<SupportBody>(req);
    const name = body.name?.trim() ?? "";
    const email = body.email?.trim() ?? "";
    const message = body.message?.trim() ?? "";

    if (!name || !email || !message) {
      throw new ApiError(
        400,
        "VALIDATION_ERROR",
        "Name, email, and message are required.",
      );
    }

    const ticket: SupportTicket = {
      id: `ZOV-SUP-${randomInt(100, 999)}`,
      name,
      email,
      message,
      status: "open",
      createdAt: new Date().toISOString(),
    };

    await repoCreateSupportTicket(ticket);

    return ok(
      {
        ticket,
        replySla: "We reply within 2 hours.",
      },
      201,
    );
  } catch (err) {
    return handleApiError(err);
  }
}
