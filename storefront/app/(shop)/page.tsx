import { Suspense } from "react";

import { CatalogUnavailable } from "@/app/components/catalog-unavailable";
import { HomeStorefront } from "@/app/components/home-storefront";
import { catalog } from "@/app/lib/catalog";
import { loadFromCatalog } from "@/app/lib/load-from-catalog";

export const metadata = {
  title: "Minorda",
  description: "Progress isn't linear. Rise is never flat.",
};

export default function HomePage() {
  return (
    <Suspense
      fallback={<p className="px-6 py-16 text-[#707072]">Hämtar produkterna…</p>}
    >
      <HomeProducts />
    </Suspense>
  );
}

async function HomeProducts() {
  const result = await loadFromCatalog("featured products", () =>
    catalog().featuredProducts(),
  );

  if (!result.ok) {
    return <CatalogUnavailable className="px-6 py-16" />;
  }

  return <HomeStorefront products={result.value} />;
}
