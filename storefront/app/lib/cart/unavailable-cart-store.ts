import type { CartStore } from "@/app/lib/cart/cart-store";
import { emptyCartView } from "@/app/lib/cart/cart-view";

export function createUnavailableCartStore(currencyCode: string): CartStore {
  const empty = emptyCartView(currencyCode);
  const current = async () => empty;
  return {
    available: false,
    load: current,
    add: current,
    setQuantity: current,
    remove: current,
  };
}
