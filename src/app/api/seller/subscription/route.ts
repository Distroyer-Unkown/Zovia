import { ApiError, handleApiError, ok, parseJsonBody } from "@/server/http";
import { repoUpdateSellerPlan } from "@/server/repo";
import type { SellerPlanId } from "@/server/types";

const PLAN_CONFIG: Record<
  SellerPlanId,
  { commissionRate: number; monthlyFeeInr: number }
> = {
  starter: { commissionRate: 0.07, monthlyFeeInr: 0 },
  pro: { commissionRate: 0.035, monthlyFeeInr: 1499 },
  enterprise: { commissionRate: 0.018, monthlyFeeInr: 4999 },
};

interface SubscriptionBody {
  planId?: SellerPlanId;
}

export async function POST(req: Request) {
  try {
    const body = await parseJsonBody<SubscriptionBody>(req);
    const planId = body.planId;

    if (!planId || !PLAN_CONFIG[planId]) {
      throw new ApiError(
        400,
        "INVALID_PLAN",
        'planId must be "starter", "pro", or "enterprise".',
      );
    }

    const seller = await repoUpdateSellerPlan(
      planId,
      PLAN_CONFIG[planId].commissionRate,
      PLAN_CONFIG[planId].monthlyFeeInr,
    );

    return ok({ seller });
  } catch (err) {
    return handleApiError(err);
  }
}
