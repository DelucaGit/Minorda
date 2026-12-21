import { beforeEach, describe, expect, it, vi } from "vitest";

import { MAX_CART_LINES } from "@/app/lib/cart/cart-lines";
import { createMockSource } from "@/app/lib/catalog/mock-source";

const requestHeaders = vi.hoisted(() => ({ clientAddress: "203.0.113.1" }));
const catalogSpy = vi.hoisted(() => ({ calls: 0 }));

vi.mock("next/headers", () => ({
  headers: async () => new Headers({ "x-forwarded-for": requestHeaders.clientAddress }),
}));

vi.mock("@/app/lib/catalog", async (importOriginal) => {
  const original = await importOriginal<typeof import("@/app/lib/catalog")>();
  return {
    ...original,
    catalog: () => {
      catalogSpy.calls += 1;
      return original.catalog();
    },
  };
});

vi.stubEnv("TRUSTED_PROXY_COUNT", "1");

const { resolveCart } = await import("@/app/lib/cart/resolve-cart");
const { ACTION_CALLS_PER_WINDOW, RateLimitedError } = await import("@/app/lib/rate-limit/action-rate-limit");
const { resolveFavorites } = await import("@/app/lib/favorites/resolve-favorites");

const HUGE_INPUT_SIZE = 50_000;
const RESOLVE_TIME_BUDGET_MS = 500;

async function allMockVariantIds(): Promise<string[]> {
  const products = await createMockSource().allProducts();
  return products.flatMap((product) => product.variants.map((variant) => variant.id));
}

async function exhaustCartLimit() {
  for (let call = 0; call < ACTION_CALLS_PER_WINDOW; call += 1) await resolveCart([]);
}

beforeEach(() => {
  catalogSpy.calls = 0;
  requestHeaders.clientAddress = "203.0.113.1";
});

describe("resolveCart", () => {
  it("resolvesKnownVariantsWithPrices", async () => {
    const [variantId] = await allMockVariantIds();
    const view = await resolveCart([{ variantId, quantity: 2 }]);
    expect(view.lines).toHaveLength(1);
    expect(view.lines[0].quantity).toBe(2);
    expect(view.count).toBe(2);
  });

  it("treatsAnythingButAnArrayAsAnEmptyCart", async () => {
    const [variantId] = await allMockVariantIds();
    const view = await resolveCart({ variantId, quantity: 1 });
    expect(view.lines).toEqual([]);
  });

  it("ignoresEverythingAfterTheLineCapBeforeParsing", async () => {
    const [variantId] = await allMockVariantIds();
    const invalidItems = Array.from({ length: MAX_CART_LINES }, () => null);
    const view = await resolveCart([...invalidItems, { variantId, quantity: 1 }]);
    expect(view.lines).toEqual([]);
  });

  it("handlesAHugeInputQuicklyAndReturnsAtMostTheLineCap", async () => {
    const variantIds = await allMockVariantIds();
    const hugeInput = Array.from({ length: HUGE_INPUT_SIZE }, (_, index) => ({
      variantId: variantIds[index % variantIds.length],
      quantity: 1,
    }));
    const startedAt = performance.now();
    const view = await resolveCart(hugeInput);
    const elapsedMs = performance.now() - startedAt;
    expect(view.lines).toHaveLength(MAX_CART_LINES);
    expect(elapsedMs).toBeLessThan(RESOLVE_TIME_BUDGET_MS);
  });

  it("rejectsWithoutCallingTheCatalogOnceAClientIsOverTheLimit", async () => {
    requestHeaders.clientAddress = "198.51.100.30";
    await exhaustCartLimit();
    catalogSpy.calls = 0;

    await expect(resolveCart([])).rejects.toBeInstanceOf(RateLimitedError);
    expect(catalogSpy.calls).toBe(0);
  });

  it("keepsTheFavoritesBucketSeparateFromTheCartBucket", async () => {
    requestHeaders.clientAddress = "198.51.100.31";
    await exhaustCartLimit();

    await expect(resolveFavorites([])).resolves.toEqual([]);
  });
});
