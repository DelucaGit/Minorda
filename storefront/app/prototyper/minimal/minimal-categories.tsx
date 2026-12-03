import Link from "next/link";
import { categoryTiles } from "@/app/lib/home-design";

export function MinimalCategories() {
  return (
    <section id="kategorier" className="scroll-mt-20 py-20">
      <div className="mx-auto max-w-[1280px] px-6 sm:px-10">
        <div className="mb-8 flex items-baseline justify-between gap-4">
          <h2 className="text-[22px] font-semibold tracking-tight">Handla efter kategori</h2>
        </div>
        <div className="grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4">
          {categoryTiles.map((tile) => (
            <Link key={tile.href} href={tile.href} className="group block">
              <div className="aspect-[3/4] overflow-hidden bg-[#f6f6f6]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={tile.image}
                  alt=""
                  className="h-full w-full object-cover transition-opacity group-hover:opacity-90"
                />
              </div>
              <p className="mt-3 text-[15px]">{tile.label}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
