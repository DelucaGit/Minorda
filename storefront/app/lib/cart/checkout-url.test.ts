import { describe, expect, it } from "vitest";

import { safeCheckoutUrl } from "@/app/lib/cart/checkout-url";

const STOREFRONT_ENDPOINT = "https://shop.minorda.test/api/2026-10/graphql.json";

describe("safeCheckoutUrl", () => {
  it("acceptsAnHttpsCheckoutOnAMyshopifyHost", () => {
    expect(safeCheckoutUrl("https://minorda.myshopify.com/cart/c/abc?key=1", null)).toBe(
      "https://minorda.myshopify.com/cart/c/abc?key=1",
    );
  });

  it("acceptsAnHttpsCheckoutOnTheStorefrontEndpointHost", () => {
    expect(safeCheckoutUrl("https://shop.minorda.test/checkouts/cn/1", STOREFRONT_ENDPOINT)).toBe(
      "https://shop.minorda.test/checkouts/cn/1",
    );
  });

  it("rejectsMissingAndUnparsableValues", () => {
    expect(safeCheckoutUrl(null, STOREFRONT_ENDPOINT)).toBeNull();
    expect(safeCheckoutUrl(undefined, STOREFRONT_ENDPOINT)).toBeNull();
    expect(safeCheckoutUrl("", STOREFRONT_ENDPOINT)).toBeNull();
    expect(safeCheckoutUrl("/checkout", STOREFRONT_ENDPOINT)).toBeNull();
  });

  it("rejectsScriptAndDataUrls", () => {
    expect(safeCheckoutUrl("javascript:alert(1)", STOREFRONT_ENDPOINT)).toBeNull();
    expect(safeCheckoutUrl("JavaScript:alert(1)//.myshopify.com", STOREFRONT_ENDPOINT)).toBeNull();
    expect(safeCheckoutUrl("data:text/html,hej", STOREFRONT_ENDPOINT)).toBeNull();
  });

  it("rejectsPlainHttp", () => {
    expect(safeCheckoutUrl("http://minorda.myshopify.com/cart", STOREFRONT_ENDPOINT)).toBeNull();
    expect(safeCheckoutUrl("http://shop.minorda.test/cart", STOREFRONT_ENDPOINT)).toBeNull();
  });

  it("rejectsOtherHosts", () => {
    expect(safeCheckoutUrl("https://evil.test/cart", STOREFRONT_ENDPOINT)).toBeNull();
    expect(safeCheckoutUrl("https://minorda.test/cart", STOREFRONT_ENDPOINT)).toBeNull();
    expect(safeCheckoutUrl("https://shop.minorda.test/cart", null)).toBeNull();
  });

  it("rejectsLookalikeHosts", () => {
    expect(safeCheckoutUrl("https://myshopify.com.evil.test/cart", STOREFRONT_ENDPOINT)).toBeNull();
    expect(safeCheckoutUrl("https://evilmyshopify.com/cart", STOREFRONT_ENDPOINT)).toBeNull();
    expect(safeCheckoutUrl("https://myshopify.com/cart", STOREFRONT_ENDPOINT)).toBeNull();
    expect(safeCheckoutUrl("https://shop.minorda.test.evil.test/cart", STOREFRONT_ENDPOINT)).toBeNull();
    expect(safeCheckoutUrl("https://evil.test\\@minorda.myshopify.com/cart", STOREFRONT_ENDPOINT)).toBeNull();
  });

  it("rejectsUrlsWithCredentials", () => {
    expect(safeCheckoutUrl("https://user:pass@minorda.myshopify.com/cart", STOREFRONT_ENDPOINT)).toBeNull();
  });
});
