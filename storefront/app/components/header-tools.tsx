"use client";

import Link from "next/link";

import { useCart } from "@/app/components/cart-provider";
import { IconBag, IconHeart } from "@/app/components/icons";
import { useFavorites } from "@/app/components/use-favorites";

export function HeaderTools() {
  const favorites = useFavorites();
  const cart = useCart();
  const cartCount = cart.view.count;

  return (
    <>
      <Link
        href="/favorites"
        aria-label={`Favoriter, ${favorites.count} sparade`}
        className="relative rounded-full p-2 hover:bg-[#f5f5f5] group-data-[transparent]:hover:bg-white/15"
      >
        <IconHeart className="h-6 w-6" filled={favorites.count > 0} />
        {favorites.count > 0 ? (
          <span className="absolute top-0 right-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#111111] px-1 text-[10px] font-bold text-white">
            {favorites.count}
          </span>
        ) : null}
      </Link>
      <Link
        href="/cart"
        aria-label={`Varukorg, ${cartCount} varor`}
        className="relative rounded-full p-2 hover:bg-[#f5f5f5] group-data-[transparent]:hover:bg-white/15"
      >
        <IconBag className="h-6 w-6" />
        {cartCount > 0 ? (
          <span className="absolute top-0 right-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#111111] px-1 text-[10px] font-bold text-white">
            {cartCount}
          </span>
        ) : null}
      </Link>
    </>
  );
}
