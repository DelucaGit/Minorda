"use client";

import { useEffect, useState } from "react";

import { ProductGrid } from "@/app/components/product-grid";
import { useFavorites } from "@/app/components/use-favorites";
import type { Product } from "@/app/lib/catalog";
import { resolveFavorites } from "@/app/lib/favorites/resolve-favorites";

type ResolvedFavorites = { key: string; products: Product[] };

const NO_PRODUCTS: Product[] = [];

export function FavoritesList() {
  const { handles } = useFavorites();
  const key = handles.join("\n");
  const [resolved, setResolved] = useState<ResolvedFavorites | null>(null);
  const [failedKey, setFailedKey] = useState<string | null>(null);

  useEffect(() => {
    if (key === "") return;
    let active = true;
    resolveFavorites(key.split("\n")).then(
      (products) => {
        if (active) setResolved({ key, products });
      },
      () => {
        if (active) setFailedKey(key);
      },
    );
    return () => {
      active = false;
    };
  }, [key]);

  return (
    <main className="mx-auto max-w-[1440px] px-6 py-12">
      <h1 className="font-display text-4xl font-bold uppercase">Favoriter</h1>
      <p className="mt-3 max-w-2xl text-[#707072]">
        Sparat i den här webbläsaren. Shopify har ingen favoritlista kopplad än.
      </p>
      <FavoritesBody
        products={key === "" ? NO_PRODUCTS : resolved?.key === key ? resolved.products : null}
        failed={failedKey === key}
      />
    </main>
  );
}

function FavoritesBody({ products, failed }: { products: Product[] | null; failed: boolean }) {
  if (products) return <ProductGrid products={products} />;
  if (failed) {
    return <p className="mt-8 text-[#707072]">Favoriterna gick inte att hämta just nu.</p>;
  }
  return <p className="mt-8 text-[#707072]">Hämtar favoriter…</p>;
}
