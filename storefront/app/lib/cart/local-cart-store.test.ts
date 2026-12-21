import { describe, expect, it } from "vitest";

import type { CartLine } from "@/app/lib/cart/cart-lines";
import { emptyCartView } from "@/app/lib/cart/cart-view";
import {
  CART_STORAGE_KEY,
  LEGACY_CART_STORAGE_KEY,
  createLocalCartStore,
  type CartStorage,
} from "@/app/lib/cart/local-cart-store";

function memoryStorage(initial: Record<string, string> = {}): CartStorage & { items: Map<string, string> } {
  const items = new Map(Object.entries(initial));
  return {
    items,
    getItem: (key) => items.get(key) ?? null,
    setItem: (key, value) => void items.set(key, value),
    removeItem: (key) => void items.delete(key),
  };
}

function storeWith(storage: CartStorage) {
  const resolved: CartLine[][] = [];
  const store = createLocalCartStore({
    getStorage: () => storage,
    resolveCart: async (lines) => {
      resolved.push(lines);
      return emptyCartView("SEK");
    },
  });
  return { store, resolved };
}

describe("local cart store", () => {
  it("addSavesTheLineByVariantIdAndResolvesIt", async () => {
    const storage = memoryStorage();
    const { store, resolved } = storeWith(storage);
    await store.add("mock-variant:tee:M");
    await store.add("mock-variant:tee:M");
    expect(JSON.parse(storage.items.get(CART_STORAGE_KEY)!)).toEqual([
      { variantId: "mock-variant:tee:M", quantity: 2 },
    ]);
    expect(resolved.at(-1)).toEqual([{ variantId: "mock-variant:tee:M", quantity: 2 }]);
  });

  it("removeAndSetQuantityUpdateTheSavedLines", async () => {
    const storage = memoryStorage();
    const { store } = storeWith(storage);
    await store.add("v1");
    await store.add("v2");
    await store.setQuantity("v1", 5);
    await store.remove("v2");
    expect(JSON.parse(storage.items.get(CART_STORAGE_KEY)!)).toEqual([{ variantId: "v1", quantity: 5 }]);
  });

  it("loadingDropsTheOldPreviewCart", async () => {
    const storage = memoryStorage({
      [LEGACY_CART_STORAGE_KEY]: JSON.stringify([{ handle: "tee", size: "M", quantity: 1 }]),
    });
    const { store, resolved } = storeWith(storage);
    await store.load();
    expect(storage.items.has(LEGACY_CART_STORAGE_KEY)).toBe(false);
    expect(resolved).toEqual([[]]);
  });

  it("unreadableSavedDataCountsAsAnEmptyCart", async () => {
    const { store, resolved } = storeWith(memoryStorage({ [CART_STORAGE_KEY]: "{not json" }));
    await store.load();
    expect(resolved).toEqual([[]]);
  });
});
