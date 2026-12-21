export type Clock = () => number;

export type FixedWindowLimiterOptions = {
  limit: number;
  windowMs: number;
  maxTrackedKeys: number;
  now?: Clock;
};

export type FixedWindowLimiter = {
  tryConsume(key: string): boolean;
  trackedKeyCount(): number;
};

type Window = {
  startedAt: number;
  count: number;
};

export function createFixedWindowLimiter({
  limit,
  windowMs,
  maxTrackedKeys,
  now = Date.now,
}: FixedWindowLimiterOptions): FixedWindowLimiter {
  const windowsByKey = new Map<string, Window>();

  function hasExpired(window: Window, currentTime: number): boolean {
    return currentTime - window.startedAt >= windowMs;
  }

  function evictExpiredOldestWindows(currentTime: number) {
    for (const [key, window] of windowsByKey) {
      if (!hasExpired(window, currentTime)) return;
      windowsByKey.delete(key);
    }
  }

  function evictOldestWindow() {
    const oldestKey = windowsByKey.keys().next().value;
    if (oldestKey !== undefined) windowsByKey.delete(oldestKey);
  }

  function makeRoomForNewKey(currentTime: number) {
    evictExpiredOldestWindows(currentTime);
    while (windowsByKey.size >= maxTrackedKeys) evictOldestWindow();
  }

  function startWindow(key: string, currentTime: number) {
    windowsByKey.delete(key);
    makeRoomForNewKey(currentTime);
    windowsByKey.set(key, { startedAt: currentTime, count: 1 });
  }

  function tryConsume(key: string): boolean {
    const currentTime = now();
    const window = windowsByKey.get(key);
    if (!window || hasExpired(window, currentTime)) {
      startWindow(key, currentTime);
      return true;
    }
    if (window.count >= limit) return false;
    window.count += 1;
    return true;
  }

  return { tryConsume, trackedKeyCount: () => windowsByKey.size };
}
