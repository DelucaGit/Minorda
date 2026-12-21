import { headers } from "next/headers";

import {
  clientAddressPolicy,
  clientKeyFromHeaders,
  type ClientAddressPolicy,
} from "@/app/lib/rate-limit/client-key";
import { createFixedWindowLimiter, type FixedWindowLimiter } from "@/app/lib/rate-limit/fixed-window-limiter";

export const ACTION_CALLS_PER_WINDOW = 60;
export const SHARED_BUCKET_CALLS_PER_WINDOW = 600;
export const ACTION_WINDOW_MS = 60_000;
export const MAX_TRACKED_CLIENTS_PER_ACTION = 10_000;

export type RateLimitedAction = "resolveCart" | "resolveFavorites";

export class RateLimitedError extends Error {
  constructor(action: RateLimitedAction) {
    super(`Too many ${action} calls, try again shortly`);
    this.name = "RateLimitedError";
  }
}

type ActionLimiters = {
  perClient: FixedWindowLimiter;
  shared: FixedWindowLimiter;
};

function createLimiter(limit: number): FixedWindowLimiter {
  return createFixedWindowLimiter({
    limit,
    windowMs: ACTION_WINDOW_MS,
    maxTrackedKeys: MAX_TRACKED_CLIENTS_PER_ACTION,
  });
}

function createActionLimiters(): ActionLimiters {
  return {
    perClient: createLimiter(ACTION_CALLS_PER_WINDOW),
    shared: createLimiter(SHARED_BUCKET_CALLS_PER_WINDOW),
  };
}

const limitersByAction: Record<RateLimitedAction, ActionLimiters> = {
  resolveCart: createActionLimiters(),
  resolveFavorites: createActionLimiters(),
};

function limiterForPolicy(limiters: ActionLimiters, policy: ClientAddressPolicy): FixedWindowLimiter {
  return policy.kind === "unconfigured" ? limiters.shared : limiters.perClient;
}

export async function enforceActionRateLimit(action: RateLimitedAction): Promise<void> {
  const policy = clientAddressPolicy();
  const clientKey = clientKeyFromHeaders(await headers(), policy);
  const limiter = limiterForPolicy(limitersByAction[action], policy);
  if (!limiter.tryConsume(clientKey)) throw new RateLimitedError(action);
}
