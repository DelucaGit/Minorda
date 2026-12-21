import type { CartView } from "@/app/lib/cart/cart-view";
import type { StoreSource } from "@/app/lib/store-source";

export type CartStore = {
  available: boolean;
  load(): Promise<CartView>;
  add(variantId: string, quantity?: number): Promise<CartView>;
  setQuantity(variantId: string, quantity: number): Promise<CartView>;
  remove(variantId: string): Promise<CartView>;
};

export type CartMode = "local" | "unavailable";

export function cartModeFor(source: StoreSource): CartMode {
  return source === "preview" ? "local" : "unavailable";
}
