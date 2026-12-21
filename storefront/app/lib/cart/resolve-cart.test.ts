import { describe, expect, it } from "vitest";

import { MAX_CART_LINES } from "@/app/lib/cart/cart-lines";
import { resolveCart } from "@/app/lib/cart/resolve-cart";
import { createMockSource } from "@/app/lib/catalog/mock-source";

const HUGE_INPUT_SIZE = 50_000;
const RESOLVE_TIME_BUDGET_MS = 500;

async function allMockVariantIds(): Promise<string[]> {
  const products = await createMockSource().allProducts();
  return products.flatMap((product) => product.variants.map((variant) => variant.id));
}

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
});
