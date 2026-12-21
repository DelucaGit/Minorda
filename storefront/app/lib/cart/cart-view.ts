import type { Money, Product, VariantMatch } from "@/app/lib/catalog";
import type { CartLine } from "@/app/lib/cart/cart-lines";

export type CartViewLine = {
  variantId: string;
  quantity: number;
  variantTitle: string;
  product: Pick<Product, "handle" | "title" | "image">;
  unitPrice: Money;
  lineTotal: Money;
};

export type CartView = {
  lines: CartViewLine[];
  subtotal: Money;
  count: number;
  checkoutUrl: string | null;
};

export function emptyCartView(currencyCode: string): CartView {
  return {
    lines: [],
    subtotal: { amount: 0, currencyCode },
    count: 0,
    checkoutUrl: null,
  };
}

function toViewLine(line: CartLine, match: VariantMatch): CartViewLine {
  const unitPrice = match.variant.price;
  return {
    variantId: line.variantId,
    quantity: line.quantity,
    variantTitle: match.variant.title,
    product: {
      handle: match.product.handle,
      title: match.product.title,
      image: match.product.image,
    },
    unitPrice,
    lineTotal: { amount: unitPrice.amount * line.quantity, currencyCode: unitPrice.currencyCode },
  };
}

export function buildCartView(
  lines: CartLine[],
  matches: VariantMatch[],
  fallbackCurrencyCode: string,
): CartView {
  const matchById = new Map(matches.map((match) => [match.variant.id, match]));
  const viewLines = lines.flatMap((line) => {
    const match = matchById.get(line.variantId);
    return match ? [toViewLine(line, match)] : [];
  });
  const currencyCode = viewLines[0]?.lineTotal.currencyCode ?? fallbackCurrencyCode;

  return {
    lines: viewLines,
    subtotal: {
      amount: viewLines.reduce((sum, line) => sum + line.lineTotal.amount, 0),
      currencyCode,
    },
    count: viewLines.reduce((sum, line) => sum + line.quantity, 0),
    checkoutUrl: null,
  };
}
