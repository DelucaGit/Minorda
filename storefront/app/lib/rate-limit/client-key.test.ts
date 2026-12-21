import { describe, expect, it } from "vitest";

import {
  clientAddressPolicy,
  clientKeyFromHeaders,
  SHARED_CLIENT_KEY,
  UNKNOWN_CLIENT_KEY,
  type ClientAddressPolicy,
} from "@/app/lib/rate-limit/client-key";

const ONE_TRUSTED_PROXY: ClientAddressPolicy = { kind: "trustedProxyCount", proxyCount: 1 };
const TWO_TRUSTED_PROXIES: ClientAddressPolicy = { kind: "trustedProxyCount", proxyCount: 2 };
const REAL_IP_HEADER: ClientAddressPolicy = { kind: "trustedHeader", headerName: "x-real-ip" };
const UNCONFIGURED: ClientAddressPolicy = { kind: "unconfigured" };

function keyFor(entries: Record<string, string>, policy: ClientAddressPolicy): string {
  return clientKeyFromHeaders(new Headers(entries), policy);
}

describe("clientAddressPolicy", () => {
  it("isUnconfiguredWhenNeitherVariableIsSet", () => {
    expect(clientAddressPolicy({})).toEqual(UNCONFIGURED);
    expect(clientAddressPolicy({ TRUSTED_CLIENT_IP_HEADER: " ", TRUSTED_PROXY_COUNT: "" })).toEqual(UNCONFIGURED);
  });

  it("readsTheTrustedHeaderNameInLowerCase", () => {
    expect(clientAddressPolicy({ TRUSTED_CLIENT_IP_HEADER: " CF-Connecting-IP " })).toEqual({
      kind: "trustedHeader",
      headerName: "cf-connecting-ip",
    });
  });

  it("prefersTheTrustedHeaderOverTheProxyCount", () => {
    expect(
      clientAddressPolicy({ TRUSTED_CLIENT_IP_HEADER: "x-real-ip", TRUSTED_PROXY_COUNT: "2" }),
    ).toEqual(REAL_IP_HEADER);
  });

  it("readsAPositiveProxyCount", () => {
    expect(clientAddressPolicy({ TRUSTED_PROXY_COUNT: " 2 " })).toEqual(TWO_TRUSTED_PROXIES);
  });

  it("treatsMalformedProxyCountsAsUnconfigured", () => {
    for (const malformed of ["0", "-1", "1.5", "two", "1e3", "01", "99999999999999999999"]) {
      expect(clientAddressPolicy({ TRUSTED_PROXY_COUNT: malformed })).toEqual(UNCONFIGURED);
    }
  });

  it("ignoresAMalformedHeaderNameAndFallsBackToTheProxyCount", () => {
    expect(clientAddressPolicy({ TRUSTED_CLIENT_IP_HEADER: "x real ip", TRUSTED_PROXY_COUNT: "1" })).toEqual(
      ONE_TRUSTED_PROXY,
    );
    expect(clientAddressPolicy({ TRUSTED_CLIENT_IP_HEADER: "x-ip:" })).toEqual(UNCONFIGURED);
  });
});

describe("clientKeyFromHeaders", () => {
  it("ignoresSpoofedLeadingEntriesWithOneTrustedProxy", () => {
    expect(keyFor({ "x-forwarded-for": "1.2.3.4, 5.6.7.8, 203.0.113.7" }, ONE_TRUSTED_PROXY)).toBe("203.0.113.7");
  });

  it("takesTheAddressTheOutermostOfSeveralTrustedProxiesSaw", () => {
    expect(keyFor({ "x-forwarded-for": "1.2.3.4, 203.0.113.7, 10.0.0.1" }, TWO_TRUSTED_PROXIES)).toBe(
      "203.0.113.7",
    );
  });

  it("treatsAForwardedListShorterThanTheProxyCountAsUnknown", () => {
    expect(keyFor({ "x-forwarded-for": "203.0.113.7" }, TWO_TRUSTED_PROXIES)).toBe(UNKNOWN_CLIENT_KEY);
    expect(keyFor({}, ONE_TRUSTED_PROXY)).toBe(UNKNOWN_CLIENT_KEY);
  });

  it("treatsAnEmptyEntryAtTheTrustedPositionAsUnknown", () => {
    expect(keyFor({ "x-forwarded-for": "1.2.3.4,  " }, ONE_TRUSTED_PROXY)).toBe(UNKNOWN_CLIENT_KEY);
  });

  it("usesTheTrustedHeaderAndIgnoresForwardedFor", () => {
    expect(keyFor({ "x-forwarded-for": "1.2.3.4", "x-real-ip": " 198.51.100.4 " }, REAL_IP_HEADER)).toBe(
      "198.51.100.4",
    );
  });

  it("takesTheFirstEntryWhenTheTrustedHeaderIsAList", () => {
    const vercelHeader: ClientAddressPolicy = { kind: "trustedHeader", headerName: "x-vercel-forwarded-for" };
    expect(keyFor({ "x-vercel-forwarded-for": "198.51.100.4, 10.0.0.1" }, vercelHeader)).toBe("198.51.100.4");
  });

  it("treatsAMissingTrustedHeaderAsUnknown", () => {
    expect(keyFor({ "x-forwarded-for": "1.2.3.4" }, REAL_IP_HEADER)).toBe(UNKNOWN_CLIENT_KEY);
  });

  it("ignoresEveryAddressHeaderWhenUnconfigured", () => {
    expect(keyFor({ "x-forwarded-for": "1.2.3.4", "x-real-ip": "5.6.7.8" }, UNCONFIGURED)).toBe(SHARED_CLIENT_KEY);
    expect(keyFor({}, UNCONFIGURED)).toBe(SHARED_CLIENT_KEY);
  });
});
