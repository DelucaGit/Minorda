import { describe, expect, it } from "vitest";

import { clientKeyFromHeaders, UNKNOWN_CLIENT_KEY } from "@/app/lib/rate-limit/client-key";

function keyFor(entries: Record<string, string>): string {
  return clientKeyFromHeaders(new Headers(entries));
}

describe("clientKeyFromHeaders", () => {
  it("usesTheFirstAddressOfForwardedFor", () => {
    expect(keyFor({ "x-forwarded-for": "203.0.113.7, 10.0.0.1, 10.0.0.2" })).toBe("203.0.113.7");
  });

  it("trimsWhitespaceAroundTheForwardedAddress", () => {
    expect(keyFor({ "x-forwarded-for": "   198.51.100.4   ,10.0.0.1" })).toBe("198.51.100.4");
  });

  it("prefersForwardedForOverRealIp", () => {
    expect(keyFor({ "x-forwarded-for": "203.0.113.7", "x-real-ip": "198.51.100.4" })).toBe("203.0.113.7");
  });

  it("fallsBackToRealIpWhenForwardedForIsMissing", () => {
    expect(keyFor({ "x-real-ip": " 198.51.100.4 " })).toBe("198.51.100.4");
  });

  it("fallsBackToRealIpWhenTheFirstForwardedEntryIsEmpty", () => {
    expect(keyFor({ "x-forwarded-for": " , 10.0.0.1", "x-real-ip": "198.51.100.4" })).toBe("198.51.100.4");
  });

  it("usesTheSharedUnknownBucketWithoutAnyAddressHeader", () => {
    expect(keyFor({})).toBe(UNKNOWN_CLIENT_KEY);
    expect(keyFor({ "x-forwarded-for": "  ", "x-real-ip": "" })).toBe(UNKNOWN_CLIENT_KEY);
  });
});
