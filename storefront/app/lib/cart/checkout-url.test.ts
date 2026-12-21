import { describe, expect, it } from "vitest";

import { configuredCheckoutHosts, safeCheckoutUrl, trustedCheckoutHosts } from "@/app/lib/cart/checkout-url";

const STOREFRONT_ENDPOINT = "https://minorda.myshopify.com/api/2026-10/graphql.json";
const TRUSTED_HOSTS = trustedCheckoutHosts(STOREFRONT_ENDPOINT, ["minorda.se", "checkout.minorda.se"]);

describe("configuredCheckoutHosts", () => {
  it("isEmptyWhenUnset", () => {
    expect(configuredCheckoutHosts({})).toEqual([]);
  });

  it("trimsLowercasesAndIgnoresEmptyEntries", () => {
    expect(configuredCheckoutHosts({ SHOPIFY_CHECKOUT_HOSTS: " Minorda.SE, ,checkout.minorda.se ," })).toEqual([
      "minorda.se",
      "checkout.minorda.se",
    ]);
  });
});

describe("trustedCheckoutHosts", () => {
  it("combinesTheStorefrontEndpointHostWithTheConfiguredHosts", () => {
    expect([...trustedCheckoutHosts(STOREFRONT_ENDPOINT, ["minorda.se"])]).toEqual([
      "minorda.myshopify.com",
      "minorda.se",
    ]);
  });

  it("usesOnlyTheConfiguredHostsWithoutAnEndpoint", () => {
    expect([...trustedCheckoutHosts(null, ["minorda.se"])]).toEqual(["minorda.se"]);
    expect([...trustedCheckoutHosts(null, [])]).toEqual([]);
  });
});

describe("safeCheckoutUrl", () => {
  it("acceptsAnHttpsCheckoutOnTheStorefrontEndpointHost", () => {
    expect(safeCheckoutUrl("https://minorda.myshopify.com/cart/c/abc?key=1", TRUSTED_HOSTS)).toBe(
      "https://minorda.myshopify.com/cart/c/abc?key=1",
    );
  });

  it("acceptsAListedPrimaryDomain", () => {
    expect(safeCheckoutUrl("https://minorda.se/checkouts/cn/1", TRUSTED_HOSTS)).toBe(
      "https://minorda.se/checkouts/cn/1",
    );
    expect(safeCheckoutUrl("https://CHECKOUT.minorda.se/cart", TRUSTED_HOSTS)).toBe(
      "https://checkout.minorda.se/cart",
    );
  });

  it("rejectsAnotherShopOnMyshopify", () => {
    expect(safeCheckoutUrl("https://attacker.myshopify.com/cart/c/abc", TRUSTED_HOSTS)).toBeNull();
  });

  it("rejectsEverythingWhenNoHostIsTrusted", () => {
    expect(safeCheckoutUrl("https://minorda.myshopify.com/cart", new Set())).toBeNull();
  });

  it("rejectsMissingAndUnparsableValues", () => {
    expect(safeCheckoutUrl(null, TRUSTED_HOSTS)).toBeNull();
    expect(safeCheckoutUrl(undefined, TRUSTED_HOSTS)).toBeNull();
    expect(safeCheckoutUrl("", TRUSTED_HOSTS)).toBeNull();
    expect(safeCheckoutUrl("/checkout", TRUSTED_HOSTS)).toBeNull();
  });

  it("rejectsScriptAndDataUrls", () => {
    expect(safeCheckoutUrl("javascript:alert(1)", TRUSTED_HOSTS)).toBeNull();
    expect(safeCheckoutUrl("JavaScript:alert(1)//minorda.se", TRUSTED_HOSTS)).toBeNull();
    expect(safeCheckoutUrl("data:text/html,hej", TRUSTED_HOSTS)).toBeNull();
  });

  it("rejectsPlainHttp", () => {
    expect(safeCheckoutUrl("http://minorda.myshopify.com/cart", TRUSTED_HOSTS)).toBeNull();
    expect(safeCheckoutUrl("http://minorda.se/cart", TRUSTED_HOSTS)).toBeNull();
  });

  it("rejectsLookalikeHosts", () => {
    expect(safeCheckoutUrl("https://minorda.se.evil.test/cart", TRUSTED_HOSTS)).toBeNull();
    expect(safeCheckoutUrl("https://evilminorda.se/cart", TRUSTED_HOSTS)).toBeNull();
    expect(safeCheckoutUrl("https://shop.minorda.se/cart", TRUSTED_HOSTS)).toBeNull();
    expect(safeCheckoutUrl("https://minorda.myshopify.com.evil.test/cart", TRUSTED_HOSTS)).toBeNull();
    expect(safeCheckoutUrl("https://evil.test\\@minorda.se/cart", TRUSTED_HOSTS)).toBeNull();
  });

  it("rejectsUrlsWithCredentials", () => {
    expect(safeCheckoutUrl("https://user:pass@minorda.se/cart", TRUSTED_HOSTS)).toBeNull();
  });
});
