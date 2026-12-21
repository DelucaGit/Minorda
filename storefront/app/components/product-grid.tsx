"use client";

import { ProductCard } from "@/app/components/product-card";
import type { Product } from "@/app/lib/catalog";

export function ProductGrid({ products }: { products: Product[] }) {
  if (products.length === 0) {
    return <p className="mt-8 text-[#707072]">Inga produkter i den här listan.</p>;
  }

  return (
    <ul className="mt-8 grid grid-cols-2 gap-6 lg:grid-cols-4">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} look="grid" />
      ))}
    </ul>
  );
}
