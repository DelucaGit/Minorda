"use server";

import { catalog } from "@/app/lib/catalog";
import { parseStoredLines } from "@/app/lib/cart/cart-lines";
import { buildCartView, type CartView } from "@/app/lib/cart/cart-view";

const MAX_RESOLVED_LINES = 100;

export async function resolveCart(lines: unknown): Promise<CartView> {
  const validLines = parseStoredLines(lines).slice(0, MAX_RESOLVED_LINES);
  const source = catalog();
  const matches = await source.variantsById(validLines.map((line) => line.variantId));
  return buildCartView(validLines, matches, source.currencyCode);
}
