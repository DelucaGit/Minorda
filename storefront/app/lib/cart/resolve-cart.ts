"use server";

import { catalog } from "@/app/lib/catalog";
import { MAX_CART_LINES, parseStoredLines } from "@/app/lib/cart/cart-lines";
import { buildCartView, type CartView } from "@/app/lib/cart/cart-view";
import { enforceActionRateLimit } from "@/app/lib/rate-limit/action-rate-limit";

function firstItemsWithinLineCap(input: unknown): unknown[] {
  if (!Array.isArray(input)) return [];
  return input.slice(0, MAX_CART_LINES);
}

export async function resolveCart(lines: unknown): Promise<CartView> {
  await enforceActionRateLimit("resolveCart");
  const validLines = parseStoredLines(firstItemsWithinLineCap(lines));
  const source = catalog();
  const matches = await source.variantsById(validLines.map((line) => line.variantId));
  return buildCartView(validLines, matches, source.currencyCode);
}
