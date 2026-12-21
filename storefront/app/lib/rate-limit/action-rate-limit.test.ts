import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const requestHeaders = vi.hoisted(() => ({ current: new Headers() }));

vi.mock("next/headers", () => ({
  headers: async () => requestHeaders.current,
}));

type RateLimitModule = typeof import("@/app/lib/rate-limit/action-rate-limit");

async function freshRateLimitModule(): Promise<RateLimitModule> {
  vi.resetModules();
  return import("@/app/lib/rate-limit/action-rate-limit");
}

async function successfulCalls(
  rateLimit: RateLimitModule,
  forwardedFor: string,
  attempts: number,
): Promise<number> {
  requestHeaders.current = new Headers({ "x-forwarded-for": forwardedFor });
  let succeeded = 0;
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    try {
      await rateLimit.enforceActionRateLimit("resolveCart");
      succeeded += 1;
    } catch (error) {
      if (!(error instanceof rateLimit.RateLimitedError)) throw error;
    }
  }
  return succeeded;
}

describe("enforceActionRateLimit", () => {
  beforeEach(() => {
    vi.stubEnv("TRUSTED_CLIENT_IP_HEADER", "");
    vi.stubEnv("TRUSTED_PROXY_COUNT", "");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("sharesOneHigherLimitBucketBetweenEveryoneWhenUnconfigured", async () => {
    const rateLimit = await freshRateLimitModule();
    const sharedLimit = rateLimit.SHARED_BUCKET_CALLS_PER_WINDOW;
    expect(sharedLimit).toBeGreaterThan(rateLimit.ACTION_CALLS_PER_WINDOW);
    expect(await successfulCalls(rateLimit, "203.0.113.7", sharedLimit - 1)).toBe(sharedLimit - 1);
    expect(await successfulCalls(rateLimit, "198.51.100.4", 2)).toBe(1);
  });

  it("limitsEachClientSeparatelyWhenAProxyCountIsConfigured", async () => {
    vi.stubEnv("TRUSTED_PROXY_COUNT", "1");
    const rateLimit = await freshRateLimitModule();
    const perClientLimit = rateLimit.ACTION_CALLS_PER_WINDOW;
    expect(await successfulCalls(rateLimit, "203.0.113.7", perClientLimit + 1)).toBe(perClientLimit);
    expect(await successfulCalls(rateLimit, "1.2.3.4, 198.51.100.4", 1)).toBe(1);
  });

  it("cannotBeDodgedBySpoofingLeadingForwardedEntries", async () => {
    vi.stubEnv("TRUSTED_PROXY_COUNT", "1");
    const rateLimit = await freshRateLimitModule();
    const perClientLimit = rateLimit.ACTION_CALLS_PER_WINDOW;
    expect(await successfulCalls(rateLimit, "203.0.113.7", perClientLimit)).toBe(perClientLimit);
    expect(await successfulCalls(rateLimit, "9.9.9.9, 203.0.113.7", 1)).toBe(0);
  });
});
