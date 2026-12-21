import { Suspense } from "react";

import { CatalogUnavailable } from "@/app/components/catalog-unavailable";
import { ProductGrid } from "@/app/components/product-grid";
import { catalog } from "@/app/lib/catalog";
import { loadFromCatalog } from "@/app/lib/load-from-catalog";
import {
  MAX_SEARCH_QUERY_LENGTH,
  normalizeSearchQuery,
  type SearchParamValue,
} from "@/app/lib/search-query";

export const metadata = {
  title: "Sök · Minorda",
};

export default function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: SearchParamValue }>;
}) {
  return (
    <Suspense
      fallback={<p className="px-6 py-16 text-[#707072]">Söker…</p>}
    >
      <SearchResults searchParams={searchParams} />
    </Suspense>
  );
}

async function SearchResults({
  searchParams,
}: {
  searchParams: Promise<{ q?: SearchParamValue }>;
}) {
  const { q } = await searchParams;
  const query = normalizeSearchQuery(q);

  if (!query) {
    return (
      <main className="mx-auto max-w-3xl px-6 py-16">
        <h1 className="font-display text-4xl font-bold uppercase">Sök</h1>
        <p className="mt-3 text-[#707072]">Skriv vad du letar efter.</p>
        <form action="/search" className="mt-6">
          <input
            name="q"
            maxLength={MAX_SEARCH_QUERY_LENGTH}
            type="search"
            placeholder="Sök utrustning..."
            className="w-full border border-[#111] px-4 py-3"
          />
        </form>
      </main>
    );
  }

  const result = await loadFromCatalog("product search", () =>
    catalog().searchProducts(query),
  );

  return (
    <main className="mx-auto max-w-[1440px] px-6 py-12">
      <h1 className="font-display text-4xl font-bold uppercase">
        Sökresultat
      </h1>
      <p className="mt-3 text-[#707072]">Visar träffar för “{query}”.</p>
      {!result.ok ? (
        <CatalogUnavailable className="mt-8" />
      ) : result.value.length === 0 ? (
        <p className="mt-8">Inga produkter matchade sökningen.</p>
      ) : (
        <ProductGrid products={result.value} />
      )}
    </main>
  );
}
