"use client";

import { useState } from "react";

import { CART_UNAVAILABLE_TEXT, useCart } from "@/app/components/cart-provider";
import { FavoriteButton } from "@/app/components/favorite-button";
import { canAddNewLine, MAX_CART_LINES } from "@/app/lib/cart/cart-lines";
import type { ProductVariant } from "@/app/lib/catalog";

const CART_FULL_TEXT = `Varukorgen rymmer högst ${MAX_CART_LINES} olika varor. Ta bort något för att lägga till fler.`;

function firstSellableVariantId(variants: ProductVariant[]): string {
  return (variants.find((variant) => variant.availableForSale) ?? variants[0])?.id ?? "";
}

export function ProductActions({
  handle,
  variants,
}: {
  handle: string;
  variants: ProductVariant[];
}) {
  const cart = useCart();
  const [variantId, setVariantId] = useState(() => firstSellableVariantId(variants));
  const [addedVariantId, setAddedVariantId] = useState<string | null>(null);
  const selectedVariant = variants.find((variant) => variant.id === variantId);
  const cartIsFull = selectedVariant !== undefined && !canAddNewLine(cart.view.lines, selectedVariant.id);
  const canAdd = cart.available && selectedVariant?.availableForSale === true && !cartIsFull;
  const addedVariant = variants.find((variant) => variant.id === addedVariantId);

  async function addSelectedVariant() {
    if (!canAdd || !selectedVariant) return;
    await cart.add(selectedVariant.id);
    setAddedVariantId(selectedVariant.id);
  }

  return (
    <div className="mt-8 max-w-md space-y-4">
      <label className="block text-sm font-semibold" htmlFor="size">
        Storlek
      </label>
      <select
        id="size"
        value={variantId}
        className="w-full rounded-lg border border-[#111] px-4 py-3"
        onChange={(event) => {
          setVariantId(event.target.value);
          setAddedVariantId(null);
        }}
      >
        {variants.map((variant) => (
          <option key={variant.id} value={variant.id} disabled={!variant.availableForSale}>
            {variant.availableForSale ? variant.title : `${variant.title} (slut)`}
          </option>
        ))}
      </select>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          className="font-display rounded-full bg-[#111] px-7 py-3 text-[14px] font-bold text-white uppercase disabled:opacity-40"
          disabled={!canAdd}
          onClick={addSelectedVariant}
        >
          Lägg i varukorg
        </button>
        <FavoriteButton handle={handle} />
      </div>
      <p className="text-sm text-[#707072]">
        <ActionNote available={cart.available} cartIsFull={cartIsFull} addedSize={addedVariant?.title ?? null} />
      </p>
    </div>
  );
}

function ActionNote({
  available,
  cartIsFull,
  addedSize,
}: {
  available: boolean;
  cartIsFull: boolean;
  addedSize: string | null;
}) {
  if (!available) return CART_UNAVAILABLE_TEXT;
  if (cartIsFull) return CART_FULL_TEXT;
  if (addedSize) return `Lade till storlek ${addedSize} i varukorgen. Det här sparas bara i din webbläsare.`;
  return "Förhandsvisning. Betalning sker hos Shopify när butiken är kopplad.";
}
