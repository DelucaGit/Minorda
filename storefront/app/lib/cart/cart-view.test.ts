import { describe, expect, it } from "vitest";

import { buildCartView, emptyCartView } from "@/app/lib/cart/cart-view";
import type { VariantMatch } from "@/app/lib/catalog";

function matchFor(variantId: string, size: string, amount: number): VariantMatch {
  const price = { amount, currencyCode: "SEK" };
  return {
    variant: { id: variantId, title: size, availableForSale: true, price },
    product: {
      id: `product-${variantId}`,
      handle: `handle-${variantId}`,
      title: `Produkt ${variantId}`,
      description: "",
      price,
      image: null,
      collections: [],
      variants: [],
    },
  };
}

describe("buildCartView", () => {
  it("linesCarryTheVariantTitleAndALineTotal", () => {
    const view = buildCartView([{ variantId: "v1", quantity: 2 }], [matchFor("v1", "M", 649)], "SEK");
    expect(view.lines).toEqual([
      {
        variantId: "v1",
        quantity: 2,
        variantTitle: "M",
        product: { handle: "handle-v1", title: "Produkt v1", image: null },
        unitPrice: { amount: 649, currencyCode: "SEK" },
        lineTotal: { amount: 1298, currencyCode: "SEK" },
      },
    ]);
  });

  it("subtotalAndCountSumEveryLine", () => {
    const view = buildCartView(
      [{ variantId: "v1", quantity: 2 }, { variantId: "v2", quantity: 1 }],
      [matchFor("v1", "M", 100), matchFor("v2", "L", 50)],
      "SEK",
    );
    expect(view.subtotal).toEqual({ amount: 250, currencyCode: "SEK" });
    expect(view.count).toBe(3);
  });

  it("linesWhoseVariantNoLongerExistsAreLeftOut", () => {
    const view = buildCartView([{ variantId: "gone", quantity: 1 }], [], "SEK");
    expect(view).toEqual(emptyCartView("SEK"));
  });

  it("emptyCartUsesTheFallbackCurrency", () => {
    expect(buildCartView([], [], "USD").subtotal).toEqual({ amount: 0, currencyCode: "USD" });
  });
});
