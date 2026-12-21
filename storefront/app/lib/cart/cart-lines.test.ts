import { describe, expect, it } from "vitest";

import { applyCartAction, parseStoredLines } from "@/app/lib/cart/cart-lines";

describe("applyCartAction", () => {
  it("addingANewVariantAppendsALine", () => {
    expect(applyCartAction([], { type: "add", variantId: "v1", quantity: 1 })).toEqual([
      { variantId: "v1", quantity: 1 },
    ]);
  });

  it("addingTheSameVariantAgainMergesIntoOneLine", () => {
    const lines = [{ variantId: "v1", quantity: 1 }];
    expect(applyCartAction(lines, { type: "add", variantId: "v1", quantity: 2 })).toEqual([
      { variantId: "v1", quantity: 3 },
    ]);
  });

  it("settingQuantityReplacesTheLineQuantity", () => {
    const lines = [{ variantId: "v1", quantity: 1 }, { variantId: "v2", quantity: 1 }];
    expect(applyCartAction(lines, { type: "setQuantity", variantId: "v2", quantity: 4 })).toEqual([
      { variantId: "v1", quantity: 1 },
      { variantId: "v2", quantity: 4 },
    ]);
  });

  it("settingQuantityToZeroOrLessRemovesTheLine", () => {
    const lines = [{ variantId: "v1", quantity: 1 }];
    expect(applyCartAction(lines, { type: "setQuantity", variantId: "v1", quantity: 0 })).toEqual([]);
    expect(applyCartAction(lines, { type: "setQuantity", variantId: "v1", quantity: -2 })).toEqual([]);
  });

  it("removeDropsOnlyThatVariant", () => {
    const lines = [{ variantId: "v1", quantity: 1 }, { variantId: "v2", quantity: 2 }];
    expect(applyCartAction(lines, { type: "remove", variantId: "v1" })).toEqual([
      { variantId: "v2", quantity: 2 },
    ]);
  });

  it("clearEmptiesTheCart", () => {
    expect(applyCartAction([{ variantId: "v1", quantity: 1 }], { type: "clear" })).toEqual([]);
  });
});

describe("parseStoredLines", () => {
  it("keepsValidLinesAndMergesDuplicates", () => {
    expect(
      parseStoredLines([
        { variantId: "v1", quantity: 1 },
        { variantId: "v1", quantity: 2 },
        { variantId: "v2", quantity: 1 },
      ]),
    ).toEqual([
      { variantId: "v1", quantity: 3 },
      { variantId: "v2", quantity: 1 },
    ]);
  });

  it("dropsMalformedLines", () => {
    expect(
      parseStoredLines([
        null,
        "v1",
        { variantId: "", quantity: 1 },
        { variantId: "v1", quantity: 0 },
        { variantId: "v1", quantity: 1.5 },
        { variantId: 7, quantity: 1 },
      ]),
    ).toEqual([]);
  });

  it("dropsOldPreviewLinesKeyedByHandleAndSize", () => {
    expect(parseStoredLines([{ handle: "apex-pro-performance-tee", size: "M", quantity: 1 }])).toEqual([]);
  });

  it("treatsAnythingButAnArrayAsAnEmptyCart", () => {
    expect(parseStoredLines({ variantId: "v1", quantity: 1 })).toEqual([]);
    expect(parseStoredLines(undefined)).toEqual([]);
  });
});
