"use client";

import Link from "next/link";
import { useRef, type RefObject } from "react";

import { FavoriteButton } from "@/app/components/favorite-button";
import { IconChevron } from "@/app/components/icons";
import type { CatalogProduct } from "@/app/lib/catalog";
import { categoryTiles } from "@/app/lib/home-design";

function scrollByCard(row: HTMLDivElement | null, direction: number) {
  row?.scrollBy({ left: direction * 320, behavior: "smooth" });
}

function RowButtons({ target }: { target: RefObject<HTMLDivElement | null> }) {
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        aria-label="Föregående"
        className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f5f5f5] hover:bg-[#e5e5e5]"
        onClick={() => scrollByCard(target.current, -1)}
      >
        <IconChevron className="h-5 w-5" direction="left" />
      </button>
      <button
        type="button"
        aria-label="Nästa"
        className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f5f5f5] hover:bg-[#e5e5e5]"
        onClick={() => scrollByCard(target.current, 1)}
      >
        <IconChevron className="h-5 w-5" direction="right" />
      </button>
    </div>
  );
}

export function HomeStorefront({ products }: { products: CatalogProduct[] }) {
  const featuredRef = useRef<HTMLDivElement>(null);

  return (
    <main>
      <section className="pb-12">
        <div className="relative flex h-[520px] items-center justify-center overflow-hidden bg-[#f5f5f5] pt-24 sm:h-[600px] lg:h-[640px] lg:pt-36">
          <picture>
            <source media="(max-width: 767px)" srcSet="/hero-mobile.webp" />
            <img
              src="/hero-desktop.webp"
              alt="Atlet i Minorda-tröja som lyfter en skivstång"
              className="absolute inset-0 h-full w-full object-cover object-center"
            />
          </picture>
          <div className="absolute inset-0 bg-black/30" />
          <div className="relative z-10 flex max-w-3xl flex-col items-center px-6 text-center text-white [text-shadow:0_2px_16px_rgba(0,0,0,0.35)]">
            <p className="font-display mb-4 text-[13px] font-bold tracking-widest text-[#c1f100] uppercase">
              Progress isn&apos;t linear. Rise is never flat.
            </p>
            <h1 className="font-display mb-5 text-[38px] leading-[0.95] font-bold tracking-tight uppercase sm:text-[52px] xl:text-[64px]">
              Träningskläder för brottare och kampsportare
            </h1>
            <p className="mb-8 max-w-xl text-[17px]">
              Trikåer, shorts, rashguards och skor som håller för hårda pass på mattan.
            </p>
            <a
              href="#produkter"
              className="font-display inline-flex rounded-full bg-[#c1f100] px-8 py-3.5 text-[14px] font-bold tracking-wide text-[#111111] uppercase [text-shadow:none] hover:bg-[#b0dc00]"
            >
              Shoppa nu
            </a>
          </div>
        </div>
      </section>

      <section id="produkter" className="scroll-mt-40 mx-auto max-w-[1440px] px-4 py-10 sm:px-6">
        <div className="mb-6 flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-[22px] font-bold tracking-tight uppercase sm:text-[28px]">
              Utvalda produkter
            </h2>
            <Link href="/collections" className="text-sm font-semibold underline underline-offset-4">
              Visa alla {products.length}
            </Link>
          </div>
          <RowButtons target={featuredRef} />
        </div>
        {products.length === 0 ? (
          <p className="text-[#707072]">Katalogen skickade inga produkter.</p>
        ) : (
          <div ref={featuredRef} className="flex snap-x gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {products.slice(0, 12).map((product, index) => (
              <article
                key={product.id}
                className="relative w-[78%] shrink-0 snap-start sm:w-[calc(33.333%-5.333px)] lg:w-[calc(20%-6.4px)]"
              >
                <FavoriteButton
                  handle={product.handle}
                  plain
                  className="absolute top-3 right-3 z-10"
                />
                <Link href={`/products/${product.handle}`} className="group block">
                  <div className="relative mb-3 aspect-[4/5] overflow-hidden bg-[#f5f5f5]">
                    {product.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={product.imageUrl}
                        alt={product.imageAlt}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    ) : null}
                    {index < 3 ? (
                      <span className="absolute bottom-3 left-3 bg-white/90 px-2.5 py-1.5 text-[13px] font-medium">
                        Nyhet
                      </span>
                    ) : null}
                  </div>
                  <h3 className="text-[14px] leading-snug font-semibold group-hover:underline">
                    {product.title}
                  </h3>
                  <p className="mt-0.5 text-[13px] text-[#707072]">
                    {[product.categoryTitle, product.collectionTitle].filter(Boolean).join(" · ")}
                  </p>
                  <p className="mt-2 text-[14px]">{product.price}</p>
                </Link>
              </article>
            ))}
          </div>
        )}
      </section>

      <section id="kategorier" className="scroll-mt-40 mx-auto max-w-[1440px] px-4 py-10 sm:px-6">
        <h2 className="font-display mb-6 text-[22px] font-bold tracking-tight uppercase sm:text-[28px]">
          Kollektioner
        </h2>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          {categoryTiles.map((tile) => (
            <Link key={tile.label} href={tile.href} className="group block">
              <div className="mb-3 aspect-[4/5] overflow-hidden bg-[#f5f5f5]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={tile.image}
                  alt={tile.label}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>
              <h3 className="text-[14px] leading-snug font-semibold group-hover:underline">
                {tile.label}
              </h3>
              <p className="mt-0.5 text-[13px] text-[#707072]">Visa kollektionen</p>
            </Link>
          ))}
        </div>
      </section>

      <section id="klubbar" className="scroll-mt-40 mx-auto max-w-[1440px] px-4 pt-4 pb-16 sm:px-6">
        <div className="grid items-center gap-8 rounded-2xl bg-[#111111] p-8 text-white sm:p-14 md:grid-cols-[3fr_2fr]">
          <div className="space-y-4">
            <p className="font-display text-[12px] font-bold tracking-widest text-[#c1f100] uppercase">
              För klubbar och lag
            </p>
            <h2 className="font-display text-[32px] leading-none font-bold tracking-tight uppercase sm:text-[46px]">
              Egna träningskläder till hela klubben
            </h2>
            <p className="max-w-xl text-[16px] text-[#b5b5b8]">
              Vi syr trikåer, rashguards och shorts med er logga och i era färger, anpassade
              för klubbens medlemmar. Berätta vad ni behöver så skickar vi en offert.
            </p>
          </div>
          <div className="flex flex-col gap-3 md:items-end">
            <a
              href="mailto:ops@minorda.com?subject=Offertförfrågan%20för%20klubb"
              className="font-display inline-flex w-fit rounded-full bg-[#c1f100] px-8 py-3.5 text-[14px] font-bold tracking-wide text-[#111111] uppercase hover:bg-[#b0dc00]"
            >
              Begär offert
            </a>
            <p className="text-[13px] text-[#8d8d8d]">Vi svarar inom tre arbetsdagar</p>
          </div>
        </div>
      </section>
    </main>
  );
}
