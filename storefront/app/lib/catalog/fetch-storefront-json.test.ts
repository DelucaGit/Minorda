import { afterEach, describe, expect, it, vi } from "vitest";

import {
  fetchStorefrontJson,
  PRIVATE_TOKEN_HEADER,
  STOREFRONT_TIMEOUT_MS,
} from "@/app/lib/catalog/shopify-source";

const ENDPOINT = "https://example.test/api/graphql.json";
const SHORT_TIMEOUT_MS = 20;

type FetchInit = RequestInit & { next?: { revalidate?: number } };

function stubFetch(respond: (init: FetchInit) => Promise<Response>) {
  const calls: FetchInit[] = [];
  vi.stubGlobal("fetch", (_url: string, init: FetchInit) => {
    calls.push(init);
    return respond(init);
  });
  return calls;
}

function hangUntilAborted(init: FetchInit): Promise<Response> {
  return new Promise((_, reject) => {
    init.signal?.addEventListener("abort", () => reject(init.signal?.reason));
  });
}

function okJson(): Promise<Response> {
  return Promise.resolve(new Response(JSON.stringify({ data: {} }), { status: 200 }));
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("fetchStorefrontJson", () => {
  it("abortsAndThrowsWhenTheCatalogDoesNotAnswerInTime", async () => {
    stubFetch(hangUntilAborted);

    await expect(
      fetchStorefrontJson(ENDPOINT, { query: "{ shop { name } }" }, { timeoutMs: SHORT_TIMEOUT_MS }),
    ).rejects.toThrow(`Kunde inte nå katalogen: inget svar inom ${SHORT_TIMEOUT_MS} ms`);
  });

  it("alwaysSendsATimeoutSignal", async () => {
    const calls = stubFetch(okJson);

    await fetchStorefrontJson(ENDPOINT, { query: "{ shop { name } }" });
    expect(calls[0].signal).toBeInstanceOf(AbortSignal);
    expect(STOREFRONT_TIMEOUT_MS).toBe(5000);
  });

  it("sharedRequestsAreCachedForAnHour", async () => {
    const calls = stubFetch(okJson);

    await fetchStorefrontJson(ENDPOINT, { query: "{ shop { name } }" });
    expect(calls[0].next).toEqual({ revalidate: 3600 });
    expect(calls[0].cache).toBeUndefined();
  });

  it("perVisitorRequestsAreNeverCached", async () => {
    const calls = stubFetch(okJson);

    await fetchStorefrontJson(ENDPOINT, { query: "{ shop { name } }", cachePolicy: "per-visitor" });
    expect(calls[0].cache).toBe("no-store");
    expect(calls[0].next).toBeUndefined();
  });

  it("theCachePolicyIsNotSentToShopify", async () => {
    const calls = stubFetch(okJson);

    await fetchStorefrontJson(ENDPOINT, {
      query: "{ shop { name } }",
      variables: { first: 1 },
      cachePolicy: "per-visitor",
    });
    expect(JSON.parse(String(calls[0].body))).toEqual({
      query: "{ shop { name } }",
      variables: { first: 1 },
    });
  });

  it("sendsThePrivateTokenHeaderWhenATokenIsGiven", async () => {
    const calls = stubFetch(okJson);

    await fetchStorefrontJson(ENDPOINT, { query: "{ shop { name } }" }, { privateToken: "test-token" });
    expect(calls[0].headers).toEqual({
      "content-type": "application/json",
      [PRIVATE_TOKEN_HEADER]: "test-token",
    });
  });

  it("sendsNoTokenHeaderWithoutAToken", async () => {
    const calls = stubFetch(okJson);

    await fetchStorefrontJson(ENDPOINT, { query: "{ shop { name } }" });
    expect(calls[0].headers).toEqual({ "content-type": "application/json" });
  });
});
