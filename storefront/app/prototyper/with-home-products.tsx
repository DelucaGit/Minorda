import { Suspense, type ReactNode } from "react";

import { loadHomeProducts, type CatalogProduct } from "@/app/lib/catalog";

type RenderHome = (products: CatalogProduct[]) => ReactNode;

export function WithHomeProducts({ render }: { render: RenderHome }) {
  return (
    <Suspense fallback={<p className="px-6 py-16 text-[#707072]">Hämtar produkterna…</p>}>
      <LoadedHome render={render} />
    </Suspense>
  );
}

async function LoadedHome({ render }: { render: RenderHome }) {
  const products = await loadHomeProducts().catch(() => []);
  return render(products);
}
