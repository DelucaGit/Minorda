import Link from "next/link";

import { FavoriteButton } from "@/app/components/favorite-button";
import { HeaderTools } from "@/app/components/header-tools";
import { IconPerson, IconSearch } from "@/app/components/icons";
import type { CatalogProduct } from "@/app/lib/catalog";
import { footerColumns, shopNav } from "@/app/lib/catalog-nav";
import {
  brandLogo,
  categoryTiles,
  heroImage,
  spotlightCards,
} from "@/app/lib/home-design";
import { WithHomeProducts } from "@/app/prototyper/with-home-products";

export const metadata = { title: "Minorda – Prototyp A: Arena" };

export default function ArenaPage() {
  return (
    <div className="font-sans text-[#111111]">
      <ArenaHeader />
      <WithHomeProducts render={(products) => <ArenaHome products={products} />} />
      <ArenaFooter />
    </div>
  );
}

function SectionTitle({ number, title, link }: { number: string; title: string; link?: { href: string; label: string } }) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4 border-b-2 border-[#111111] pb-3">
      <h2 className="font-arena flex items-baseline gap-4 text-[34px] leading-none font-extrabold uppercase italic sm:text-[44px]">
        <span className="text-[18px] font-bold not-italic text-[#9a9a9a]">{number}</span>
        {title}
      </h2>
      {link ? (
        <Link href={link.href} className="font-arena text-[16px] font-bold uppercase hover:underline">
          {link.label} →
        </Link>
      ) : null}
    </div>
  );
}

function ArenaHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-[#e5e5e5] bg-white">
      <div className="mx-auto grid h-20 max-w-[1440px] grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-6 px-6">
        <nav className="hidden items-center gap-6 lg:flex">
          {shopNav.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="font-arena text-[17px] font-bold whitespace-nowrap uppercase hover:text-[#707072]"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <Link href="/prototyper/arena" className="col-start-2 flex items-center gap-2" aria-label="Minorda hem">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={brandLogo.src} alt="" className="h-8 w-auto" />
          <span className="font-arena text-[30px] font-extrabold tracking-tight uppercase italic">
            Minorda
          </span>
        </Link>
        <div className="col-start-3 flex items-center justify-end gap-1">
          <IconSearch className="mr-2 h-6 w-6" />
          <HeaderTools />
          <span className="p-2" aria-hidden="true">
            <IconPerson className="h-6 w-6" />
          </span>
        </div>
      </div>
    </header>
  );
}

function ArenaHome({ products }: { products: CatalogProduct[] }) {
  const [featured, ...rest] = spotlightCards;

  return (
    <main>
      <section className="mx-auto max-w-[1440px] px-6 pt-6 pb-14">
        <div className="grid items-stretch gap-0 border-2 border-[#111111] md:grid-cols-[3fr_2fr]">
          <div className="relative h-[280px] overflow-hidden sm:h-[360px] md:h-auto md:min-h-[400px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={heroImage.src} alt={heroImage.alt} className="absolute inset-0 h-full w-full object-cover" />
            <span className="font-arena absolute top-5 left-5 text-[15px] font-bold tracking-wider text-[#c1f100] uppercase">
              Säsong 2026 · Kamp och brottning
            </span>
          </div>
          <div className="flex flex-col justify-center gap-6 border-t-2 border-[#111111] p-8 md:border-t-0 md:border-l-2 lg:p-12">
            <h1 className="font-arena text-[52px] leading-[0.88] font-extrabold uppercase italic xl:text-[76px]">
              Progress isn&apos;t linear.
              <br />
              Rise is never flat.
            </h1>
            <p className="max-w-md text-[16px] text-[#4a4a4d]">
              Kläder för brottare och kampsportare som tränar hårt varje dag. Starka sömmar och tyg som följer kroppen.
            </p>
            <a
              href="#kategorier"
              className="font-arena inline-flex w-fit items-center gap-3 bg-[#c1f100] px-8 py-4 text-[20px] font-extrabold uppercase italic hover:bg-[#b0dc00]"
            >
              Shoppa nu <span aria-hidden="true">→</span>
            </a>
          </div>
        </div>
      </section>

      <section id="kategorier" className="mx-auto max-w-[1440px] scroll-mt-24 px-6 py-10">
        <SectionTitle number="01" title="Handla efter kategori" />
        <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
          {categoryTiles.map((tile) => (
            <Link key={tile.label} href={tile.href} className="group block">
              <div className="aspect-[4/5] overflow-hidden bg-[#f3f3f3]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={tile.image}
                  alt={tile.label}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <p className="font-arena mt-3 flex items-center justify-between border-b border-[#111111] pb-2 text-[20px] leading-tight font-bold uppercase">
                {tile.label}
                <span aria-hidden="true" className="group-hover:translate-x-1">→</span>
              </p>
            </Link>
          ))}
        </div>
      </section>

      <section id="produkter" className="mx-auto max-w-[1440px] scroll-mt-24 px-6 py-10">
        <SectionTitle
          number="02"
          title="Populärt just nu"
          link={{ href: "/collections", label: `Visa alla ${products.length}` }}
        />
        <div className="grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4">
          {products.slice(0, 8).map((product) => (
            <article key={product.id} className="relative">
              <FavoriteButton handle={product.handle} className="absolute top-3 right-3 z-10" />
              <Link href={`/products/${product.handle}`} className="group block">
                <div className="relative mb-3 aspect-square overflow-hidden bg-[#f3f3f3]">
                  {product.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={product.imageUrl} alt={product.imageAlt} className="h-full w-full object-cover" />
                  ) : null}
                  <span className="font-arena absolute inset-x-0 bottom-0 translate-y-full bg-[#c1f100] py-2.5 text-center text-[17px] font-extrabold uppercase italic transition-transform group-hover:translate-y-0">
                    Välj storlek
                  </span>
                </div>
                <h3 className="font-arena text-[20px] leading-tight font-bold uppercase">{product.title}</h3>
                <p className="mt-1 text-[15px] font-semibold text-[#4a4a4d]">{product.price}</p>
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section id="senaste" className="mx-auto max-w-[1440px] scroll-mt-24 px-6 py-10">
        <SectionTitle number="03" title="Det senaste inom Minorda" />
        <div className="grid gap-5 lg:grid-cols-2">
          <SpotlightTile card={featured} tall />
          <div className="grid gap-5">
            {rest.map((card) => (
              <SpotlightTile key={card.title} card={card} />
            ))}
          </div>
        </div>
      </section>

      <section id="klubbar" className="mx-auto max-w-[1440px] scroll-mt-24 px-6 pt-10 pb-20">
        <div className="grid items-center gap-8 bg-[#c1f100] p-8 sm:p-14 md:grid-cols-[3fr_2fr]">
          <div className="space-y-4">
            <p className="font-arena text-[16px] font-bold tracking-wider uppercase">04 · För klubbar och lag</p>
            <h2 className="font-arena text-[48px] leading-[0.9] font-extrabold uppercase italic sm:text-[68px]">
              Egna kläder i klubbens färger
            </h2>
            <p className="max-w-xl text-[16px] text-[#2a2a2a]">
              Vi tar fram trikåer, rashguards och shorts med er logga och era färger. Berätta vad ni behöver så skickar vi en offert.
            </p>
          </div>
          <div className="flex flex-col gap-3 md:items-end">
            <a
              href="mailto:ops@minorda.com?subject=Offertförfrågan%20för%20klubb"
              className="font-arena inline-flex w-fit items-center gap-3 border-2 border-[#111111] bg-white px-8 py-4 text-[20px] font-extrabold uppercase italic hover:bg-[#111111] hover:text-white"
            >
              Begär offert <span aria-hidden="true">→</span>
            </a>
            <p className="text-[13px] font-semibold">Svar inom två arbetsdagar</p>
          </div>
        </div>
      </section>
    </main>
  );
}

function SpotlightTile({ card, tall = false }: { card: (typeof spotlightCards)[number]; tall?: boolean }) {
  return (
    <Link
      href={card.href}
      className={`group relative block overflow-hidden bg-[#f3f3f3] ${tall ? "min-h-[420px] lg:min-h-full" : "min-h-[260px]"}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={card.image} alt={card.alt} className="absolute inset-0 h-full w-full object-cover object-top" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-6 text-white">
        <p className="font-arena text-[15px] font-bold tracking-wider text-[#c1f100] uppercase">{card.eyebrow}</p>
        <h3 className="font-arena text-[34px] leading-none font-extrabold uppercase italic">{card.title}</h3>
        <p className="font-arena mt-3 text-[17px] font-bold uppercase group-hover:underline">{card.action} →</p>
      </div>
    </Link>
  );
}

function ArenaFooter() {
  return (
    <footer className="border-t-2 border-[#111111] bg-white">
      <div className="mx-auto grid max-w-[1440px] grid-cols-2 gap-8 px-6 py-12 md:grid-cols-4">
        {footerColumns.map((column) => (
          <div key={column.title}>
            <h2 className="font-arena mb-3 text-[20px] font-bold uppercase">{column.title}</h2>
            <ul className="space-y-2 text-[14px] text-[#4a4a4d]">
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-[#111111] hover:underline">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="mx-auto max-w-[1440px] overflow-hidden px-6">
        <p className="font-arena text-[22vw] leading-[0.8] font-extrabold tracking-tight text-[#f0f0f0] uppercase italic select-none">
          Minorda
        </p>
      </div>
      <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-2 border-t border-[#e5e5e5] px-6 py-6 text-[13px] text-[#707072] md:flex-row">
        <p>© 2026 Minorda. Alla rättigheter förbehållna.</p>
        <p className="font-arena font-bold text-[#111111] uppercase">Progress isn&apos;t linear. Rise is never flat.</p>
      </div>
    </footer>
  );
}
