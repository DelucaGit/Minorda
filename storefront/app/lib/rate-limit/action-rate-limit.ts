import { headers } from "next/headers";

import { clientKeyFromHeaders } from "@/app/lib/rate-limit/client-key";
import { createFixedWindowLimiter, type FixedWindowLimiter } from "@/app/lib/rate-limit/fixed-window-limiter";

export const ACTION_CALLS_PER_WINDOW = 60;
export const ACTION_WINDOW_MS = 60_000;
export const MAX_TRACKED_CLIENTS_PER_ACTION = 10_000;

export type RateLimitedAction = "resolveCart" | "resolveFavorites";

export class RateLimitedError extends Error {
  constructor(action: RateLimitedAction) {
    super(`Too many ${action} calls, try again shortly`);
    this.name = "RateLimitedError";
  }
}

function createActionLimiter(): FixedWindowLimiter {
  return createFixedWindowLimiter({
    limit: ACTION_CALLS_PER_WINDOW,
    windowMs: ACTION_WINDOW_MS,
    maxTrackedKeys: MAX_TRACKED_CLIENTS_PER_ACTION,
  });
}

const limitersByAction: Record<RateLimitedAction, FixedWindowLimiter> = {
  resolveCart: createActionLimiter(),
  resolveFavorites: createActionLimiter(),
};

export async function enforceActionRateLimit(action: RateLimitedAction): Promise<void> {
  const clientKey = clientKeyFromHeaders(await headers());
  if (!limitersByAction[action].tryConsume(clientKey)) throw new RateLimitedError(action);
}
