import { describe, expect, it } from "vitest";

import {
  StorefrontEndpointError,
  storeSource,
  storefrontEndpoint,
  storefrontPrivateToken,
} from "@/app/lib/store-source";

const SHOP_ENDPOINT = "https://shop.example.com/api/2026-10/graphql.json";

describe("storeSource", () => {
  it("usesTheConfiguredSourceWhenItIsValid", () => {
    expect(storeSource({ STORE_SOURCE: "preview", NODE_ENV: "production" })).toBe(
      "preview",
    );
    expect(storeSource({ STORE_SOURCE: "shopify", NODE_ENV: "development" })).toBe(
      "shopify",
    );
  });

  it("productionWithoutAConfiguredSourceSellsFromShopify", () => {
    expect(storeSource({ NODE_ENV: "production" })).toBe("shopify");
  });

  it("developmentWithoutAConfiguredSourceUsesThePreviewCatalog", () => {
    expect(storeSource({ NODE_ENV: "development" })).toBe("preview");
    expect(storeSource({ STORE_SOURCE: "unknown" })).toBe("preview");
  });
});

describe("storefrontEndpoint", () => {
  it("returnsTheConfiguredEndpoint", () => {
    expect(storefrontEndpoint({ SHOPIFY_STOREFRONT_ENDPOINT: SHOP_ENDPOINT })).toBe(
      SHOP_ENDPOINT,
    );
  });

  it("trimsSurroundingWhitespace", () => {
    expect(
      storefrontEndpoint({ SHOPIFY_STOREFRONT_ENDPOINT: `  ${SHOP_ENDPOINT}\n` }),
    ).toBe(SHOP_ENDPOINT);
  });

  it("refusesToGuessAnEndpointWhenNoneIsConfigured", () => {
    expect(() => storefrontEndpoint({})).toThrow(StorefrontEndpointError);
    expect(() => storefrontEndpoint({})).toThrow(/SHOPIFY_STOREFRONT_ENDPOINT is not set/);
  });

  it("treatsABlankEndpointAsMissing", () => {
    expect(() => storefrontEndpoint({ SHOPIFY_STOREFRONT_ENDPOINT: "   " })).toThrow(
      /is not set/,
    );
  });

  it("rejectsAnEndpointThatIsNotHttps", () => {
    expect(() =>
      storefrontEndpoint({ SHOPIFY_STOREFRONT_ENDPOINT: "http://shop.example.com" }),
    ).toThrow(/must be an https URL/);
    expect(() =>
      storefrontEndpoint({ SHOPIFY_STOREFRONT_ENDPOINT: "not a url" }),
    ).toThrow(/must be an https URL/);
  });
});

describe("storefrontPrivateToken", () => {
  it("returnsTheConfiguredTokenTrimmed", () => {
    expect(storefrontPrivateToken({ SHOPIFY_STOREFRONT_PRIVATE_TOKEN: "  shpat_test  " })).toBe(
      "shpat_test",
    );
  });

  it("isNullWhenTheTokenIsMissingOrBlank", () => {
    expect(storefrontPrivateToken({})).toBeNull();
    expect(storefrontPrivateToken({ SHOPIFY_STOREFRONT_PRIVATE_TOKEN: "   " })).toBeNull();
  });

  it("neverReadsATokenFromAPublicVariable", () => {
    expect(
      storefrontPrivateToken({ NEXT_PUBLIC_SHOPIFY_STOREFRONT_PRIVATE_TOKEN: "leaked" }),
    ).toBeNull();
  });
});
