import { describe, expect, it } from "vitest";

import { createFixedWindowLimiter } from "@/app/lib/rate-limit/fixed-window-limiter";

const LIMIT = 3;
const WINDOW_MS = 1_000;
const MAX_TRACKED_KEYS = 5;

function createManualClock(startAt = 0) {
  let currentTime = startAt;
  return {
    now: () => currentTime,
    advance: (ms: number) => {
      currentTime += ms;
    },
  };
}

function createTestLimiter(clock = createManualClock()) {
  return createFixedWindowLimiter({
    limit: LIMIT,
    windowMs: WINDOW_MS,
    maxTrackedKeys: MAX_TRACKED_KEYS,
    now: clock.now,
  });
}

function consumeTimes(limiter: ReturnType<typeof createTestLimiter>, key: string, times: number): boolean[] {
  return Array.from({ length: times }, () => limiter.tryConsume(key));
}

describe("createFixedWindowLimiter", () => {
  it("allowsCallsUpToTheLimitAndBlocksAfter", () => {
    const limiter = createTestLimiter();
    expect(consumeTimes(limiter, "a", LIMIT + 2)).toEqual([true, true, true, false, false]);
  });

  it("keepsBlockingUntilTheWindowHasPassed", () => {
    const clock = createManualClock();
    const limiter = createTestLimiter(clock);
    consumeTimes(limiter, "a", LIMIT);
    clock.advance(WINDOW_MS - 1);
    expect(limiter.tryConsume("a")).toBe(false);
  });

  it("recoversOnceTheWindowHasPassed", () => {
    const clock = createManualClock();
    const limiter = createTestLimiter(clock);
    consumeTimes(limiter, "a", LIMIT + 1);
    clock.advance(WINDOW_MS);
    expect(consumeTimes(limiter, "a", LIMIT + 1)).toEqual([true, true, true, false]);
  });

  it("countsEachKeySeparately", () => {
    const limiter = createTestLimiter();
    consumeTimes(limiter, "a", LIMIT + 1);
    expect(limiter.tryConsume("b")).toBe(true);
  });

  it("neverTracksMoreKeysThanItsBoundWhenManyClientsArrive", () => {
    const limiter = createTestLimiter();
    for (let index = 0; index < 1_000; index += 1) limiter.tryConsume(`client-${index}`);
    expect(limiter.trackedKeyCount()).toBe(MAX_TRACKED_KEYS);
  });

  it("evictsTheOldestKeyFirstWhenFull", () => {
    const limiter = createTestLimiter();
    consumeTimes(limiter, "oldest", LIMIT);
    for (let index = 0; index < MAX_TRACKED_KEYS; index += 1) limiter.tryConsume(`client-${index}`);
    expect(limiter.tryConsume("oldest")).toBe(true);
    expect(limiter.tryConsume(`client-${MAX_TRACKED_KEYS - 1}`)).toBe(true);
  });

  it("dropsExpiredKeysBeforeEvictingLiveOnes", () => {
    const clock = createManualClock();
    const limiter = createTestLimiter(clock);
    for (let index = 0; index < MAX_TRACKED_KEYS - 1; index += 1) limiter.tryConsume(`stale-${index}`);
    clock.advance(WINDOW_MS);
    consumeTimes(limiter, "live", LIMIT);
    limiter.tryConsume("newcomer");
    expect(limiter.trackedKeyCount()).toBe(2);
    expect(limiter.tryConsume("live")).toBe(false);
  });
});
