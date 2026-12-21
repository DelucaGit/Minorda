"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import type { CartMode, CartStore } from "@/app/lib/cart/cart-store";
import { emptyCartView, type CartView } from "@/app/lib/cart/cart-view";
import { createLocalCartStore } from "@/app/lib/cart/local-cart-store";
import { resolveCart } from "@/app/lib/cart/resolve-cart";
import { createUnavailableCartStore } from "@/app/lib/cart/unavailable-cart-store";

export const CART_UNAVAILABLE_TEXT =
  "Varukorgen kopplas in när butiken kopplas till Shopify. Tills dess går det inte att lägga varor här.";

type CartState = {
  view: CartView;
  loaded: boolean;
  failed: boolean;
};

type Cart = CartState & {
  available: boolean;
  add(variantId: string, quantity?: number): Promise<void>;
  setQuantity(variantId: string, quantity: number): Promise<void>;
  remove(variantId: string): Promise<void>;
};

const CartContext = createContext<Cart | null>(null);

function createCartStore(mode: CartMode, currencyCode: string): CartStore {
  if (mode === "unavailable") return createUnavailableCartStore(currencyCode);
  return createLocalCartStore({
    getStorage: () => window.localStorage,
    resolveCart,
  });
}

export function CartProvider({
  mode,
  currencyCode,
  children,
}: {
  mode: CartMode;
  currencyCode: string;
  children: ReactNode;
}) {
  const [store] = useState(() => createCartStore(mode, currencyCode));
  const [state, setState] = useState<CartState>(() => ({
    view: emptyCartView(currencyCode),
    loaded: false,
    failed: false,
  }));
  const latestRequest = useRef(0);

  const run = useCallback(
    (operation: (cartStore: CartStore) => Promise<CartView>): Promise<void> => {
      latestRequest.current += 1;
      const request = latestRequest.current;
      const isLatest = () => request === latestRequest.current;
      return operation(store).then(
        (view) => {
          if (isLatest()) setState({ view, loaded: true, failed: false });
        },
        () => {
          if (isLatest()) setState((current) => ({ ...current, loaded: true, failed: true }));
        },
      );
    },
    [store],
  );

  useEffect(() => {
    void run((cartStore) => cartStore.load());
  }, [run]);

  const cart = useMemo<Cart>(
    () => ({
      ...state,
      available: store.available,
      add: (variantId, quantity) => run((cartStore) => cartStore.add(variantId, quantity)),
      setQuantity: (variantId, quantity) =>
        run((cartStore) => cartStore.setQuantity(variantId, quantity)),
      remove: (variantId) => run((cartStore) => cartStore.remove(variantId)),
    }),
    [state, store, run],
  );

  return <CartContext.Provider value={cart}>{children}</CartContext.Provider>;
}

export function useCart(): Cart {
  const cart = useContext(CartContext);
  if (!cart) {
    throw new Error("useCart must be used inside CartProvider");
  }
  return cart;
}
