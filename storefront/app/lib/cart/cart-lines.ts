export type CartLine = { variantId: string; quantity: number };

export type CartAction =
  | { type: "add"; variantId: string; quantity: number }
  | { type: "setQuantity"; variantId: string; quantity: number }
  | { type: "remove"; variantId: string }
  | { type: "clear" };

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

function addQuantity(lines: CartLine[], variantId: string, quantity: number): CartLine[] {
  const existing = lines.find((line) => line.variantId === variantId);
  if (!existing) return setQuantity([...lines, { variantId, quantity: 0 }], variantId, quantity);
  return setQuantity(lines, variantId, existing.quantity + quantity);
}

function setQuantity(lines: CartLine[], variantId: string, quantity: number): CartLine[] {
  const wholeQuantity = Math.floor(quantity);
  if (!Number.isFinite(wholeQuantity) || wholeQuantity <= 0) {
    return lines.filter((line) => line.variantId !== variantId);
  }
  return lines.map((line) =>
    line.variantId === variantId ? { ...line, quantity: wholeQuantity } : line,
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function toCartLine(value: unknown): CartLine | null {
  if (!isRecord(value)) return null;
  const { variantId, quantity } = value;
  if (typeof variantId !== "string" || variantId.length === 0) return null;
  if (typeof quantity !== "number" || !Number.isInteger(quantity) || quantity <= 0) return null;
  return { variantId, quantity };
}

export function parseStoredLines(value: unknown): CartLine[] {
  if (!Array.isArray(value)) return [];
  return value.reduce<CartLine[]>((lines, item) => {
    const line = toCartLine(item);
    if (!line) return lines;
    return applyCartAction(lines, { type: "add", ...line });
  }, []);
}
