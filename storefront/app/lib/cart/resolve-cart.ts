"use server";

import { catalog } from "@/app/lib/catalog";
import { MAX_CART_LINES, parseStoredLines } from "@/app/lib/cart/cart-lines";
import { buildCartView, type CartView } from "@/app/lib/cart/cart-view";
import { configuredCheckoutHosts, safeCheckoutUrl, trustedCheckoutHosts } from "@/app/lib/cart/checkout-url";
import { enforceActionRateLimit } from "@/app/lib/rate-limit/action-rate-limit";
import { storeSource, storefrontEndpoint } from "@/app/lib/store-source";

function firstItemsWithinLineCap(input: unknown): unknown[] {
  if (!Array.isArray(input)) return [];
  return input.slice(0, MAX_CART_LINES);
}

function checkoutHostsForCurrentStore(): Set<string> {
  if (storeSource() !== "shopify") return new Set();
  return trustedCheckoutHosts(storefrontEndpoint(), configuredCheckoutHosts());
}

function withSafeCheckoutUrl(view: CartView): CartView {
  return { ...view, checkoutUrl: safeCheckoutUrl(view.checkoutUrl, checkoutHostsForCurrentStore()) };
}

export async function resolveCart(lines: unknown): Promise<CartView> {
  await enforceActionRateLimit("resolveCart");
  const validLines = parseStoredLines(firstItemsWithinLineCap(lines));
  const source = catalog();
  const matches = await source.variantsById(validLines.map((line) => line.variantId));
  return withSafeCheckoutUrl(buildCartView(validLines, matches, source.currencyCode));
}
