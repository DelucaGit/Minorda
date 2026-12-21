import { describe, expect, it } from "vitest";

import {
  applyCartAction,
  canAddNewLine,
  MAX_CART_LINES,
  MAX_LINE_QUANTITY,
  MAX_VARIANT_ID_LENGTH,
  parseStoredLines,
} from "@/app/lib/cart/cart-lines";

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

describe("cart line bounds", () => {
  const PARSE_TIME_BUDGET_MS = 500;
  const HUGE_INPUT_SIZE = 50_000;

  function fullCart(): { variantId: string; quantity: number }[] {
    return Array.from({ length: MAX_CART_LINES }, (_, index) => ({ variantId: `v${index}`, quantity: 1 }));
  }

  it("addingANewVariantToAFullCartIsRefused", () => {
    const lines = fullCart();
    expect(applyCartAction(lines, { type: "add", variantId: "one-more", quantity: 1 })).toEqual(lines);
    expect(canAddNewLine(lines, "one-more")).toBe(false);
  });

  it("increasingAnExistingLineInAFullCartStillWorksAndClamps", () => {
    const lines = fullCart();
    const increased = applyCartAction(lines, { type: "add", variantId: "v0", quantity: 500 });
    expect(increased).toHaveLength(MAX_CART_LINES);
    expect(increased[0]).toEqual({ variantId: "v0", quantity: MAX_LINE_QUANTITY });
    expect(canAddNewLine(lines, "v0")).toBe(true);
  });

  it("addingANewVariantJustBelowTheLineCapWorks", () => {
    const lines = fullCart().slice(1);
    expect(applyCartAction(lines, { type: "add", variantId: "last", quantity: 1 })).toHaveLength(MAX_CART_LINES);
  });

  it("addingBeyondTheQuantityCapClampsToTheCap", () => {
    const lines = [{ variantId: "v1", quantity: MAX_LINE_QUANTITY - 1 }];
    expect(applyCartAction(lines, { type: "add", variantId: "v1", quantity: 5 })).toEqual([
      { variantId: "v1", quantity: MAX_LINE_QUANTITY },
    ]);
  });

  it("addingAHugeQuantityToANewVariantClampsToTheCap", () => {
    expect(applyCartAction([], { type: "add", variantId: "v1", quantity: 1_000_000 })).toEqual([
      { variantId: "v1", quantity: MAX_LINE_QUANTITY },
    ]);
  });

  it("settingQuantityAboveTheCapClampsToTheCap", () => {
    const lines = [{ variantId: "v1", quantity: 1 }];
    expect(applyCartAction(lines, { type: "setQuantity", variantId: "v1", quantity: 500 })).toEqual([
      { variantId: "v1", quantity: MAX_LINE_QUANTITY },
    ]);
  });

  it("parsingClampsAStoredQuantityAboveTheCap", () => {
    expect(parseStoredLines([{ variantId: "v1", quantity: Number.MAX_SAFE_INTEGER }])).toEqual([
      { variantId: "v1", quantity: MAX_LINE_QUANTITY },
    ]);
  });

  it("parsingClampsMergedDuplicatesToTheCap", () => {
    expect(
      parseStoredLines([
        { variantId: "v1", quantity: 60 },
        { variantId: "v1", quantity: 60 },
      ]),
    ).toEqual([{ variantId: "v1", quantity: MAX_LINE_QUANTITY }]);
  });

  it("parsingDropsAVariantIdLongerThanTheCap", () => {
    const longVariantId = "v".repeat(MAX_VARIANT_ID_LENGTH + 1);
    const longestAllowedVariantId = "v".repeat(MAX_VARIANT_ID_LENGTH);
    expect(
      parseStoredLines([
        { variantId: longVariantId, quantity: 1 },
        { variantId: longestAllowedVariantId, quantity: 1 },
      ]),
    ).toEqual([{ variantId: longestAllowedVariantId, quantity: 1 }]);
  });

  it("parsingKeepsTheOrderOfFirstAppearanceWhenMerging", () => {
    expect(
      parseStoredLines([
        { variantId: "v2", quantity: 1 },
        { variantId: "v1", quantity: 1 },
        null,
        { variantId: "v2", quantity: 1 },
      ]),
    ).toEqual([
      { variantId: "v2", quantity: 2 },
      { variantId: "v1", quantity: 1 },
    ]);
  });

  it("parsingAHugeInputFinishesQuickly", () => {
    const hugeInput = Array.from({ length: HUGE_INPUT_SIZE }, (_, index) => ({
      variantId: `v${index}`,
      quantity: 1,
    }));
    const startedAt = performance.now();
    const lines = parseStoredLines(hugeInput);
    const elapsedMs = performance.now() - startedAt;
    expect(lines).toHaveLength(HUGE_INPUT_SIZE);
    expect(elapsedMs).toBeLessThan(PARSE_TIME_BUDGET_MS);
  });
});
