export type CartLine = { variantId: string; quantity: number };

export type CartAction =
  | { type: "add"; variantId: string; quantity: number }
  | { type: "setQuantity"; variantId: string; quantity: number }
  | { type: "remove"; variantId: string }
  | { type: "clear" };

export const MAX_CART_LINES = 100;
export const MAX_LINE_QUANTITY = 99;
export const MAX_VARIANT_ID_LENGTH = 200;

export function applyCartAction(lines: CartLine[], action: CartAction): CartLine[] {
  switch (action.type) {
    case "add":
      return addQuantity(lines, action.variantId, action.quantity);
    case "setQuantity":
      return setQuantity(lines, action.variantId, action.quantity);
    case "remove":
      return lines.filter((line) => line.variantId !== action.variantId);
    case "clear":
      return [];
  }
}

export function canAddNewLine(lines: readonly { variantId: string }[], variantId: string): boolean {
  if (lines.some((line) => line.variantId === variantId)) return true;
  return lines.length < MAX_CART_LINES;
}

function addQuantity(lines: CartLine[], variantId: string, quantity: number): CartLine[] {
  const existing = lines.find((line) => line.variantId === variantId);
  if (existing) return setQuantity(lines, variantId, existing.quantity + quantity);
  if (!canAddNewLine(lines, variantId)) return lines;
  return setQuantity([...lines, { variantId, quantity: 0 }], variantId, quantity);
}

function setQuantity(lines: CartLine[], variantId: string, quantity: number): CartLine[] {
  const wholeQuantity = Math.floor(quantity);
  if (!Number.isFinite(wholeQuantity) || wholeQuantity <= 0) {
    return lines.filter((line) => line.variantId !== variantId);
  }
  const cappedQuantity = capQuantity(wholeQuantity);
  return lines.map((line) =>
    line.variantId === variantId ? { ...line, quantity: cappedQuantity } : line,
  );
}

function capQuantity(quantity: number): number {
  return Math.min(quantity, MAX_LINE_QUANTITY);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isValidVariantId(value: unknown): value is string {
  return typeof value === "string" && value.length > 0 && value.length <= MAX_VARIANT_ID_LENGTH;
}

function isPositiveWholeNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value > 0;
}

function toCartLine(value: unknown): CartLine | null {
  if (!isRecord(value)) return null;
  const { variantId, quantity } = value;
  if (!isValidVariantId(variantId)) return null;
  if (!isPositiveWholeNumber(quantity)) return null;
  return { variantId, quantity: capQuantity(quantity) };
}

export function parseStoredLines(value: unknown): CartLine[] {
  if (!Array.isArray(value)) return [];
  const quantityByVariant = new Map<string, number>();
  for (const item of value) {
    const line = toCartLine(item);
    if (!line) continue;
    const previousQuantity = quantityByVariant.get(line.variantId) ?? 0;
    quantityByVariant.set(line.variantId, capQuantity(previousQuantity + line.quantity));
  }
  return Array.from(quantityByVariant, ([variantId, quantity]) => ({ variantId, quantity }));
}
