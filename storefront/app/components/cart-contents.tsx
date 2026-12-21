"use client";

import Link from "next/link";

import { CART_UNAVAILABLE_TEXT, useCart } from "@/app/components/cart-provider";
import { formatMoney } from "@/app/lib/catalog/money";
import { MAX_LINE_QUANTITY } from "@/app/lib/cart/cart-lines";
import type { CartViewLine } from "@/app/lib/cart/cart-view";
import { productPath } from "@/app/lib/product-path";

const LOCAL_CHECKOUT_PATH = "/checkout";

const continueShoppingButton =
  "font-display mt-8 inline-block rounded-full bg-[#111] px-7 py-3 text-[14px] font-bold text-white uppercase";

export function CartContents() {
  const cart = useCart();

  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="font-display text-4xl font-bold uppercase">Varukorg</h1>
      <p className="mt-3 text-[#707072]">
        {cart.available
          ? "Ingen betalning dras i den här testbutiken. Du kan ändå gå vidare till kassan och se hur beställningen avslutas."
          : CART_UNAVAILABLE_TEXT}
      </p>
      <CartBody />
    </main>
  );
}

function CartBody() {
  const cart = useCart();

  if (!cart.available) {
    return (
      <Link href="/collections" className={continueShoppingButton}>
        Fortsätt handla
      </Link>
    );
  }

  if (!cart.loaded) {
    return <p className="mt-8 text-[#707072]">Hämtar varukorgen…</p>;
  }

  if (cart.failed) {
    return <p className="mt-8 text-[#707072]">Varukorgen gick inte att läsa just nu. Försök igen om en stund.</p>;
  }

  if (cart.view.lines.length === 0) {
    return (
      <Link href="/collections" className={continueShoppingButton}>
        Fortsätt handla
      </Link>
    );
  }

  return (
    <>
      <ul className="mt-8 divide-y divide-[#e5e5e5]">
        {cart.view.lines.map((line) => (
          <CartLineRow key={line.variantId} line={line} />
        ))}
      </ul>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <Link href="/collections" className="font-semibold text-[#0047ff]">
          Fortsätt handla
        </Link>
        <div className="text-right">
          <p className="font-display text-2xl font-bold">Totalt {formatMoney(cart.view.subtotal)}</p>
          <Link
            href={cart.view.checkoutUrl ?? LOCAL_CHECKOUT_PATH}
            className="font-display mt-4 inline-block rounded-full bg-[#c1f100] px-7 py-3 text-[14px] font-bold text-[#111] uppercase"
          >
            Till kassan
          </Link>
        </div>
      </div>
    </>
  );
}

function CartLineRow({ line }: { line: CartViewLine }) {
  const cart = useCart();
  const productHref = productPath(line.product.handle);

  return (
    <li className="flex gap-4 py-4">
      <Link href={productHref} className="h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-[#f5f5f5]">
        {line.product.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={line.product.image.url} alt="" className="h-full w-full object-cover" />
        ) : null}
      </Link>
      <div className="min-w-0 flex-1">
        <Link href={productHref} className="font-display font-bold hover:text-[#0047ff]">
          {line.product.title}
        </Link>
        <p className="text-sm text-[#707072]">Storlek {line.variantTitle}</p>
        <div className="mt-2 flex items-center gap-2">
          <button
            type="button"
            className="h-8 w-8 rounded-full bg-[#f5f5f5]"
            aria-label="Minska antal"
            onClick={() => cart.setQuantity(line.variantId, line.quantity - 1)}
          >
            −
          </button>
          <span>{line.quantity}</span>
          <button
            type="button"
            className="h-8 w-8 rounded-full bg-[#f5f5f5] disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Öka antal"
            disabled={line.quantity >= MAX_LINE_QUANTITY}
            onClick={() => cart.setQuantity(line.variantId, line.quantity + 1)}
          >
            +
          </button>
          <button
            type="button"
            className="ml-2 text-sm font-semibold text-[#0047ff]"
            onClick={() => cart.remove(line.variantId)}
          >
            Ta bort
          </button>
        </div>
      </div>
      <p className="font-display font-bold">{formatMoney(line.lineTotal)}</p>
    </li>
  );
}
