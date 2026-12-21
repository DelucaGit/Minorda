import {
  applyCartAction,
  parseStoredLines,
  type CartAction,
  type CartLine,
} from "@/app/lib/cart/cart-lines";
import type { CartStore } from "@/app/lib/cart/cart-store";
import type { CartView } from "@/app/lib/cart/cart-view";

export const CART_STORAGE_KEY = "minorda-cart-v2";
export const LEGACY_CART_STORAGE_KEY = "minorda-preview-cart";

export type CartStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export function createLocalCartStore({
  getStorage,
  resolveCart,
}: {
  getStorage: () => CartStorage;
  resolveCart: (lines: CartLine[]) => Promise<CartView>;
}): CartStore {
  function readLines(): CartLine[] {
    const storage = getStorage();
    storage.removeItem(LEGACY_CART_STORAGE_KEY);
    try {
      return parseStoredLines(JSON.parse(storage.getItem(CART_STORAGE_KEY) ?? "[]"));
    } catch {
      return [];
    }
  }

  async function update(action: CartAction): Promise<CartView> {
    const nextLines = applyCartAction(readLines(), action);
    getStorage().setItem(CART_STORAGE_KEY, JSON.stringify(nextLines));
    return resolveCart(nextLines);
  }

  return {
    available: true,
    async load() {
      return resolveCart(readLines());
    },
    add(variantId, quantity = 1) {
      return update({ type: "add", variantId, quantity });
    },
    setQuantity(variantId, quantity) {
      return update({ type: "setQuantity", variantId, quantity });
    },
    remove(variantId) {
      return update({ type: "remove", variantId });
    },
  };
}
