import Link from "next/link";
import { FavoriteButton } from "@/app/components/favorite-button";
import type { CatalogProduct } from "@/app/lib/catalog";

export function MinimalProducts({ products }: { products: CatalogProduct[] }) {
  return (
    <section id="produkter" className="scroll-mt-20 py-20">
      <div className="mx-auto max-w-[1280px] px-6 sm:px-10">
        <div className="mb-8 flex items-baseline justify-between gap-4">
          <h2 className="text-[22px] font-semibold tracking-tight">Populärt just nu</h2>
          <Link href="/collections" className="text-[14px] underline-offset-4 hover:underline">
            Visa alla {products.length}
          </Link>
        </div>
        {products.length === 0 ? (
          <p className="text-[#6f6f6f]">Katalogen skickade inga produkter.</p>
        ) : (
          <div className="grid grid-cols-2 gap-x-5 gap-y-12 lg:grid-cols-4">
            {products.slice(0, 8).map((product) => (
              <article key={product.id} className="relative">
                <FavoriteButton handle={product.handle} className="absolute top-2 right-2 z-10" />
                <Link href={`/products/${product.handle}`} className="group block">
                  <div className="aspect-square overflow-hidden bg-[#f6f6f6]">
                    {product.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={product.imageUrl}
                        alt={product.imageAlt}
                        className="h-full w-full object-cover"
                      />
                    ) : null}
                  </div>
                  <div className="mt-3 flex items-baseline justify-between gap-3">
                    <p className="text-[14px] underline-offset-4 group-hover:underline">
                      {product.title}
                    </p>
                    <p className="shrink-0 text-[14px] text-[#6f6f6f]">{product.price}</p>
                  </div>
                </Link>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
