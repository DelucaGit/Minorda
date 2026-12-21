import Link from "next/link";
import { Suspense } from "react";

import { CatalogUnavailable } from "@/app/components/catalog-unavailable";
import { ProductActions } from "@/app/components/product-actions";
import { catalog, formatMoney, type Product } from "@/app/lib/catalog";
import { loadFromCatalog } from "@/app/lib/load-from-catalog";
import { handleFromRouteParam } from "@/app/lib/product-path";

export default function ProductPage({
  params,
}: {
  params: Promise<{ handle: string }>;
}) {
  return (
    <Suspense
      fallback={<p className="px-6 py-16 text-[#707072]">Hämtar produkten…</p>}
    >
      <ProductDetails params={params} />
    </Suspense>
  );
}

async function ProductDetails({
  params,
}: {
  params: Promise<{ handle: string }>;
}) {
  const handle = handleFromRouteParam((await params).handle);
  const result = await loadFromCatalog("product by handle", () =>
    catalog().productByHandle(handle),
  );

  if (!result.ok) {
    return (
      <main className="mx-auto max-w-3xl px-6 py-16">
        <CatalogUnavailable />
      </main>
    );
  }

  if (!result.value) {
    return (
      <main className="mx-auto max-w-3xl px-6 py-16">
        <h1 className="font-display text-3xl font-bold uppercase">
          Produkten finns inte
        </h1>
        <p className="mt-3 text-[#707072]">
          Den här adressen matchar ingen produkt i katalogen.
        </p>
        <Link href="/collections" className="mt-6 inline-block font-bold text-[#0047ff]">
          Tillbaka till alla produkter
        </Link>
      </main>
    );
  }

  const product = result.value;
  const collection = highlightedCollection(product);

  return (
    <main className="mx-auto grid max-w-[1440px] gap-10 px-6 py-12 md:grid-cols-2">
      <div className="overflow-hidden rounded-xl bg-white">
        {product.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.image.url}
            alt={product.image.alt}
            className="h-full w-full object-cover"
          />
        ) : null}
      </div>
      <div>
        {collection ? (
          <Link
            href={`/collections/${collection.handle}`}
            className="font-display text-[12px] font-bold tracking-widest text-[#0047ff] uppercase"
          >
            {collection.title}
          </Link>
        ) : (
          <p className="font-display text-[12px] font-bold tracking-widest text-[#0047ff] uppercase">
            Minorda
          </p>
        )}
        <h1 className="font-display mt-2 text-4xl font-bold uppercase">
          {product.title}
        </h1>
        <p className="font-display mt-4 text-2xl font-bold text-[#0047ff]">
          {formatMoney(product.price)}
        </p>
        {product.description ? (
          <p className="mt-6 max-w-xl text-[16px] leading-7 text-[#707072]">
            {product.description}
          </p>
        ) : null}
        <ProductActions handle={product.handle} variants={product.variants} />
      </div>
    </main>
  );
}

function highlightedCollection(product: Product) {
  return product.collections.at(-1) ?? null;
}
