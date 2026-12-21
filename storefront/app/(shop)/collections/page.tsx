import { Suspense } from "react";

import { CatalogMenu } from "@/app/components/catalog-menu";
import { CatalogUnavailable } from "@/app/components/catalog-unavailable";
import { ProductGrid } from "@/app/components/product-grid";
import { catalog } from "@/app/lib/catalog";
import { loadFromCatalog } from "@/app/lib/load-from-catalog";

export const metadata = {
  title: "Handla · Minorda",
};

export default function CollectionsPage() {
  return (
    <Suspense
      fallback={<p className="px-6 py-16 text-[#707072]">Hämtar produkterna…</p>}
    >
      <CollectionGrid />
    </Suspense>
  );
}

async function CollectionGrid() {
  const result = await loadFromCatalog("all products", () =>
    catalog().allProducts(),
  );

  return (
    <main className="mx-auto max-w-[1440px] px-6 py-12">
      <h1 className="font-display text-4xl font-bold tracking-tight uppercase">
        Alla produkter
      </h1>
      <p className="mt-3 max-w-2xl text-[#707072]">
        {result.ok ? `${result.value.length} produkter.` : "Listan gick inte att läsa."}
      </p>
      <CatalogMenu />
      {!result.ok ? (
        <CatalogUnavailable className="mt-8" />
      ) : (
        <ProductGrid products={result.value} />
      )}
    </main>
  );
}
